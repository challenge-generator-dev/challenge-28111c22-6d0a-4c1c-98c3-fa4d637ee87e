import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { CreateOrderService } from '../application/orders/create-order.service';
import { DynamoOrderRepository } from '../infrastructure/persistence/dynamodb/dynamo-order.repository';
import { Order } from '../domain/model/order';
import { IdGenerator } from '../domain/port/id-generator';
import { OrderCreatorRepository } from '../domain/port/order-creator.repository';
import {
  InvalidOrderError,
  OrderAlreadyExistsError,
  PersistenceError,
} from '../shared/errors/application-errors';

const ValidationError = InvalidOrderError;

function buildOrder(): Order {
  return Order.create({
    orderId: 'order-1',
    customerId: 'customer-1',
    lines: [{ productId: 'product-1', quantity: 2, unitPrice: 10 }],
    currency: 'USD',
    now: new Date('2024-01-01T00:00:00.000Z'),
  });
}

function buildCreateService() {
  const create = jest
    .fn<Promise<void>, [Order]>()
    .mockImplementation(async () => undefined);
  const generate = jest.fn<string, []>().mockReturnValue('order-123');
  const repository: OrderCreatorRepository = { create };
  const idGenerator = { generate } as unknown as IdGenerator;
  const service = new CreateOrderService(repository, idGenerator);

  return { service, create, generate };
}

function buildRepository(send: jest.Mock): DynamoOrderRepository {
  const client = { send } as unknown as DynamoDBDocumentClient;
  return new DynamoOrderRepository(client, 'orders-test');
}

describe('CreateOrderService', () => {
  it('create_valid_order_persists_once', async () => {
    const { service, create, generate } = buildCreateService();

    const order = await service.execute({
      customerId: ' customer-1 ',
      lines: [
        { productId: 'product-1', quantity: 2, unitPrice: 10.5 },
        { productId: 'product-2', quantity: 1, unitPrice: 4.25 },
      ],
      currency: 'usd',
      totalAmount: 25.25,
    });

    expect(order.orderId).toBe('order-123');
    expect(String(order.status).toUpperCase()).toBe('PENDING');
    expect(order.version).toBe(1);
    expect(order.totalAmount).toBe(25.25);
    expect(order.lines).toHaveLength(2);
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(order);
    expect(generate).toHaveBeenCalledTimes(1);
  });

  it('create_rejects_invalid_items_without_write', async () => {
    const { service, create, generate } = buildCreateService();

    await expect(
      service.execute({
        customerId: 'customer-1',
        lines: [],
        currency: 'USD',
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    await expect(
      service.execute({
        customerId: 'customer-1',
        lines: [{ productId: 'product-1', quantity: 0, unitPrice: 10 }],
        currency: 'USD',
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    expect(create).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });

  it('create_rejects_total_mismatch_without_write', async () => {
    const { service, create, generate } = buildCreateService();

    await expect(
      service.execute({
        customerId: 'customer-1',
        lines: [
          { productId: 'product-1', quantity: 2, unitPrice: 10 },
          { productId: 'product-2', quantity: 1, unitPrice: 5 },
        ],
        currency: 'USD',
        totalAmount: 99.99,
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    expect(create).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });
});

describe('DynamoOrderRepository', () => {
  it('save_writes_item_with_uniqueness_condition', async () => {
    const send = jest.fn().mockResolvedValue({});
    const repository = buildRepository(send);
    const order = buildOrder();

    await repository.save(order);

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0] as PutCommand;
    expect(command).toBeInstanceOf(PutCommand);

    const input = command.input;
    expect(input.TableName).toBe('orders-test');
    expect(input.ConditionExpression).toBe('attribute_not_exists(orderId)');

    const item = input.Item as Record<string, unknown>;
    expect(item).toMatchObject({
      orderId: 'order-1',
      customerId: 'customer-1',
      currency: 'USD',
      version: 1,
      totalAmount: 20,
    });

    const lines = item.lines as Array<Record<string, unknown>>;
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({
      productId: 'product-1',
      quantity: 2,
      unitPrice: 10,
    });
  });

  it('save_duplicate_does_not_overwrite', async () => {
    const conditionalError = new ConditionalCheckFailedException({
      message: 'The conditional request failed',
      $metadata: {},
    });
    const send = jest.fn().mockRejectedValue(conditionalError);
    const repository = buildRepository(send);

    await expect(repository.save(buildOrder())).rejects.toBeInstanceOf(
      OrderAlreadyExistsError,
    );
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('save_dynamo_failure_maps_to_persistence_error', async () => {
    const throttling = Object.assign(new Error('Rate exceeded'), {
      name: 'ThrottlingException',
    });
    const send = jest.fn().mockRejectedValue(throttling);
    const repository = buildRepository(send);

    await expect(repository.save(buildOrder())).rejects.toBeInstanceOf(
      PersistenceError,
    );
    expect(send).toHaveBeenCalledTimes(1);
  });
});
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { OrderReadService } from '../application/orders/order-read.service';
import { UpdateOrderService } from '../application/orders/update-order.service';
import {
  Order,
  RehydrateOrderInput,
} from '../domain/model/order';
import { OrderReaderRepository } from '../domain/port/order-reader.repository';
import { OrderUpdateRepository } from '../domain/port/order-update.repository';
import { DynamoOrderReader } from '../infrastructure/persistence/dynamodb/dynamo-order.reader';
import { DynamoOrderUpdater } from '../infrastructure/persistence/dynamodb/dynamo-order.updater';
import {
  InvalidOrderError,
  OrderNotFoundError,
  OrderVersionConflictError,
  PersistenceError,
} from '../shared/errors/application-errors';

const buildOrder = (overrides: Partial<RehydrateOrderInput> = {}): Order =>
  Order.rehydrate({
    orderId: 'order-1',
    customerId: 'customer-1',
    lines: [{ productId: 'product-1', quantity: 2, unitPrice: 10 }],
    currency: 'USD',
    status: 'PENDING',
    version: 3,
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
    ...overrides,
  });

const buildItem = (order: Order): Record<string, unknown> => {
  const primitives = order.toPrimitives();
  return {
    orderId: primitives.orderId,
    customerId: primitives.customerId,
    lines: primitives.lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    })),
    totalAmount: primitives.totalAmount,
    currency: primitives.currency,
    status: primitives.status,
    version: primitives.version,
    createdAt: primitives.createdAt,
    updatedAt: primitives.updatedAt,
  };
};

const asDocumentClient = (send: jest.Mock): DynamoDBDocumentClient =>
  ({ send } as unknown as DynamoDBDocumentClient);

describe('fase f2 - lectura y actualización de ordenes', () => {
  describe('OrderReadService', () => {
    it('get_existing_order_returns_domain_model', async () => {
      const order = buildOrder();
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => order),
      };
      const service = new OrderReadService(reader);

      const result = await service.getById('order-1');

      expect(result).toBe(order);
      expect(reader.findById).toHaveBeenCalledTimes(1);
      expect(reader.findById).toHaveBeenCalledWith('order-1');
    });

    it('get_missing_order_raises_not_found', async () => {
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => null),
      };
      const service = new OrderReadService(reader);

      await expect(service.getById('missing-order')).rejects.toBeInstanceOf(
        OrderNotFoundError,
      );
    });

    it('get_blank_id_is_rejected', async () => {
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => null),
      };
      const service = new OrderReadService(reader);

      await expect(service.getById('   ')).rejects.toMatchObject({
        httpStatus: 400,
      });
      expect(reader.findById).not.toHaveBeenCalled();
    });
  });

  describe('DynamoOrderReader', () => {
    it('reader_gets_and_maps_order', async () => {
      const order = buildOrder();
      const send = jest.fn(async () => ({ Item: buildItem(order) }));
      const reader = new DynamoOrderReader(asDocumentClient(send), 'orders-test');

      const result = await reader.getById('order-1');

      expect(send).toHaveBeenCalledTimes(1);
      const command = send.mock.calls[0][0] as GetCommand;
      expect(command).toBeInstanceOf(GetCommand);
      expect(command.input).toMatchObject({
        TableName: 'orders-test',
        Key: { orderId: 'order-1' },
      });

      if (result === null) {
        throw new Error('Expected the stored order to be mapped');
      }
      expect(result.toPrimitives()).toMatchObject({
        orderId: 'order-1',
        customerId: 'customer-1',
        currency: 'USD',
        status: 'PENDING',
        version: 3,
      });
      expect(result.toPrimitives().lines).toHaveLength(1);
    });

    it('reader_missing_item_returns_null', async () => {
      const send = jest.fn(async () => ({}));
      const reader = new DynamoOrderReader(asDocumentClient(send), 'orders-test');

      await expect(reader.getById('missing-order')).resolves.toBeNull();
    });

    it('reader_sdk_failure_maps_to_persistence_error', async () => {
      const send = jest.fn(async () => {
        throw new Error('socket timeout');
      });
      const reader = new DynamoOrderReader(asDocumentClient(send), 'orders-test');

      await expect(reader.getById('order-1')).rejects.toBeInstanceOf(
        PersistenceError,
      );
    });
  });

  describe('UpdateOrderService', () => {
    it('update_valid_order_increments_version', async () => {
      const current = buildOrder({ version: 3, status: 'PENDING' });
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => current),
      };
      const update = jest.fn(async (order: Order) => order);
      const updater = { update } as unknown as OrderUpdateRepository;
      const service = new UpdateOrderService(reader, updater);

      const result = await service.execute(
        'order-1',
        {
          lines: [{ productId: 'product-2', quantity: 1, unitPrice: 5.5 }],
          now: new Date('2025-01-02T00:00:00.000Z'),
        },
        3,
      );

      expect(reader.findById).toHaveBeenCalledWith('order-1');
      expect(update).toHaveBeenCalledTimes(1);

      const [sentOrder, sentExpectedVersion] = update.mock.calls[0];
      expect(sentExpectedVersion).toBe(3);
      expect(sentOrder.toPrimitives().version).toBe(4);
      expect(result.toPrimitives().version).toBe(4);
      expect(result.toPrimitives().totalAmount).toBe(5.5);
      expect(result.toPrimitives().updatedAt).toBe(
        '2025-01-02T00:00:00.000Z',
      );
    });

    it('update_invalid_transition_does_not_write', async () => {
      const current = buildOrder({ version: 2, status: 'CANCELLED' });
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => current),
      };
      const update = jest.fn(async (order: Order) => order);
      const updater = { update } as unknown as OrderUpdateRepository;
      const service = new UpdateOrderService(reader, updater);

      await expect(
        service.execute('order-1', { status: 'pending' }, 2),
      ).rejects.toBeInstanceOf(InvalidOrderError);
      expect(update).not.toHaveBeenCalled();
    });

    it('update_missing_order_raises_not_found', async () => {
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => null),
      };
      const update = jest.fn(async (order: Order) => order);
      const updater = { update } as unknown as OrderUpdateRepository;
      const service = new UpdateOrderService(reader, updater);

      await expect(
        service.execute('missing-order', { currency: 'EUR' }, 1),
      ).rejects.toBeInstanceOf(OrderNotFoundError);
      expect(update).not.toHaveBeenCalled();
    });

    it('update_version_conflict_is_reported', async () => {
      const current = buildOrder({ version: 3 });
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => current),
      };
      const conflict = new OrderVersionConflictError('order-1', 3, 4);
      const update = jest.fn(async () => {
        throw conflict;
      });
      const updater = { update } as unknown as OrderUpdateRepository;
      const service = new UpdateOrderService(reader, updater);

      await expect(
        service.execute('order-1', { currency: 'EUR' }, 3),
      ).rejects.toBeInstanceOf(OrderVersionConflictError);
      expect(update).toHaveBeenCalledTimes(1);
    });
  });

  describe('DynamoOrderUpdater', () => {
    it('updater_writes_with_version_condition', async () => {
      const order = buildOrder({ version: 4 });
      const send = jest.fn(async () => ({ Attributes: buildItem(order) }));
      const updater = new DynamoOrderUpdater(
        asDocumentClient(send),
        'orders-test',
      );

      const result = await updater.update(order, 3);

      expect(send).toHaveBeenCalledTimes(1);
      const command = send.mock.calls[0][0] as UpdateCommand;
      expect(command).toBeInstanceOf(UpdateCommand);
      expect(command.input.TableName).toBe('orders-test');
      expect(command.input.Key).toEqual({ orderId: 'order-1' });
      expect(command.input.ConditionExpression).toContain(
        'version = :expectedVersion',
      );
      expect(command.input.ExpressionAttributeValues).toMatchObject({
        ':expectedVersion': 3,
        ':version': 4,
        ':status': 'PENDING',
        ':currency': 'USD',
      });
      expect(command.input.ReturnValues).toBe('ALL_NEW');
      expect(result.toPrimitives().version).toBe(4);
    });

    it('updater_condition_failure_maps_conflict', async () => {
      const order = buildOrder({ version: 4 });
      const send = jest.fn(async () => {
        throw new ConditionalCheckFailedException({
          message: 'The conditional request failed',
          $metadata: {},
        });
      });
      const updater = new DynamoOrderUpdater(
        asDocumentClient(send),
        'orders-test',
      );

      await expect(updater.update(order, 3)).rejects.toBeInstanceOf(
        OrderVersionConflictError,
      );
    });

    it('updater_sdk_failure_maps_persistence_error', async () => {
      const order = buildOrder({ version: 4 });
      const send = jest.fn(async () => {
        throw new Error('request timed out');
      });
      const updater = new DynamoOrderUpdater(
        asDocumentClient(send),
        'orders-test',
      );

      await expect(updater.update(order, 3)).rejects.toBeInstanceOf(
        PersistenceError,
      );
    });
  });
});
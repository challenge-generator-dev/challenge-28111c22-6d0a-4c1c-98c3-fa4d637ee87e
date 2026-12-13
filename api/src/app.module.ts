import { Module, type Provider } from '@nestjs/common';
import {
  DynamoDBClient,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

import { CreateOrderService } from './application/orders/create-order.service';
import { DeleteOrderService } from './application/orders/delete-order.service';
import { OrderReadService } from './application/orders/order-read.service';
import { OrderSearchService } from './application/orders/order-search.service';
import { UpdateOrderService } from './application/orders/update-order.service';
import { type IdGenerator } from './domain/port/id-generator';
import { type OrderCreatorRepository } from './domain/port/order-creator.repository';
import { type OrderDeleteRepository } from './domain/port/order-delete.repository';
import { type OrderReaderRepository } from './domain/port/order-reader.repository';
import { type OrderSearchRepository } from './domain/port/order-search.repository';
import { type OrderUpdateRepository } from './domain/port/order-update.repository';
import { DYNAMODB_DOCUMENT_CLIENT } from './infrastructure/config/dynamodb.provider';
import { CreateOrderController } from './infrastructure/http/controllers/create-order.controller';
import { DeleteOrderController } from './infrastructure/http/controllers/delete-order.controller';
import { GetOrderController } from './infrastructure/http/controllers/get-order.controller';
import { SearchOrdersController } from './infrastructure/http/controllers/search-orders.controller';
import { UpdateOrderController } from './infrastructure/http/controllers/update-order.controller';
import { OrderHttpMapper } from './infrastructure/http/mappers/order-http.mapper';
import { RandomIdGenerator } from './infrastructure/id/random-id.generator';
import { DynamoOrderSearchRepository } from './infrastructure/persistence/dynamodb/dynamo-order-search.repository';
import { DynamoOrderDeleter } from './infrastructure/persistence/dynamodb/dynamo-order.deleter';
import { DynamoOrderReader } from './infrastructure/persistence/dynamodb/dynamo-order.reader';
import { DynamoOrderRepository } from './infrastructure/persistence/dynamodb/dynamo-order.repository';
import { DynamoOrderUpdater } from './infrastructure/persistence/dynamodb/dynamo-order.updater';

const ORDER_CREATOR_REPOSITORY = 'orders.OrderCreatorRepository';
const ORDER_READER_REPOSITORY = 'orders.OrderReaderRepository';
const ORDER_UPDATE_REPOSITORY = 'orders.OrderUpdateRepository';
const ORDER_DELETE_REPOSITORY = 'orders.OrderDeleteRepository';
const ORDER_SEARCH_REPOSITORY = 'orders.OrderSearchRepository';
const ID_GENERATOR = 'orders.IdGenerator';

function firstEnvironmentValue(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name]?.trim();

    if (value !== undefined && value.length > 0) {
      return value;
    }
  }

  return undefined;
}

function buildDynamoDbClientConfiguration(): DynamoDBClientConfig {
  const region =
    firstEnvironmentValue(
      'AWS_REGION',
      'AWS_DEFAULT_REGION',
      'DYNAMODB_REGION',
    ) ?? 'us-east-1';
  const endpoint =
    firstEnvironmentValue(
      'DYNAMODB_ENDPOINT',
      'DYNAMODB_ENDPOINT_URL',
      'AWS_ENDPOINT_URL_DYNAMODB',
    ) ?? 'http://localhost:8000';
  const accessKeyId = firstEnvironmentValue('AWS_ACCESS_KEY_ID');
  const secretAccessKey = firstEnvironmentValue('AWS_SECRET_ACCESS_KEY');
  const sessionToken = firstEnvironmentValue('AWS_SESSION_TOKEN');

  const configuration: DynamoDBClientConfig = {
    region,
    endpoint,
    maxAttempts: 1,
  };

  if (accessKeyId !== undefined && secretAccessKey !== undefined) {
    configuration.credentials = {
      accessKeyId,
      secretAccessKey,
      ...(sessionToken !== undefined ? { sessionToken } : {}),
    };
  }

  return configuration;
}

const dynamoDbDocumentClientProvider: Provider = {
  provide: DYNAMODB_DOCUMENT_CLIENT,
  useFactory: (): DynamoDBDocumentClient => {
    const client = new DynamoDBClient(buildDynamoDbClientConfiguration());

    return DynamoDBDocumentClient.from(client, {
      marshallOptions: {
        removeUndefinedValues: true,
        convertClassInstanceToMap: true,
      },
    });
  },
};

const persistenceProviders: Provider[] = [
  {
    provide: ORDER_CREATOR_REPOSITORY,
    useClass: DynamoOrderRepository,
  },
  {
    provide: ORDER_READER_REPOSITORY,
    useClass: DynamoOrderReader,
  },
  {
    provide: ORDER_UPDATE_REPOSITORY,
    useClass: DynamoOrderUpdater,
  },
  {
    provide: ORDER_DELETE_REPOSITORY,
    useClass: DynamoOrderDeleter,
  },
  {
    provide: ORDER_SEARCH_REPOSITORY,
    useClass: DynamoOrderSearchRepository,
  },
  {
    provide: ID_GENERATOR,
    useClass: RandomIdGenerator,
  },
];

const applicationProviders: Provider[] = [
  {
    provide: CreateOrderService,
    useFactory: (
      orderCreator: OrderCreatorRepository,
      idGenerator: IdGenerator,
    ): CreateOrderService =>
      new CreateOrderService(orderCreator, idGenerator),
    inject: [ORDER_CREATOR_REPOSITORY, ID_GENERATOR],
  },
  {
    provide: OrderReadService,
    useFactory: (
      orderReader: OrderReaderRepository,
    ): OrderReadService => new OrderReadService(orderReader),
    inject: [ORDER_READER_REPOSITORY],
  },
  {
    provide: UpdateOrderService,
    useFactory: (
      orderReader: OrderReaderRepository,
      orderUpdater: OrderUpdateRepository,
    ): UpdateOrderService =>
      new UpdateOrderService(orderReader, orderUpdater),
    inject: [ORDER_READER_REPOSITORY, ORDER_UPDATE_REPOSITORY],
  },
  {
    provide: DeleteOrderService,
    useFactory: (
      orderDeleteRepository: OrderDeleteRepository,
    ): DeleteOrderService => new DeleteOrderService(orderDeleteRepository),
    inject: [ORDER_DELETE_REPOSITORY],
  },
  {
    provide: OrderSearchService,
    useFactory: (
      orderSearchRepository: OrderSearchRepository,
    ): OrderSearchService => new OrderSearchService(orderSearchRepository),
    inject: [ORDER_SEARCH_REPOSITORY],
  },
  {
    provide: OrderHttpMapper,
    useClass: OrderHttpMapper,
  },
];

@Module({
  controllers: [
    CreateOrderController,
    GetOrderController,
    SearchOrdersController,
    UpdateOrderController,
    DeleteOrderController,
  ],
  providers: [
    dynamoDbDocumentClientProvider,
    ...persistenceProviders,
    ...applicationProviders,
  ],
})
export class AppModule {}
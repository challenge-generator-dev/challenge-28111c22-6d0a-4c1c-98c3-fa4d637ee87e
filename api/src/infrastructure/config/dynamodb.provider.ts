import { Module, Provider } from '@nestjs/common';
import {
  DynamoDBClient,
  DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import {
  AppEnvironment,
  getEnvironment,
  loadEnvironment,
} from './environment';

export const DYNAMODB_DOCUMENT_CLIENT = 'DYNAMODB_DOCUMENT_CLIENT';
export const DYNAMODB_CLIENT = 'DYNAMODB_CLIENT';
export const DYNAMODB_DOCUMENT_CLIENT_TOKEN = DYNAMODB_DOCUMENT_CLIENT;

const LOCAL_ACCESS_KEY = 'local';
const LOCAL_SECRET_KEY = 'local';

function isLocalEndpoint(endpoint: string): boolean {
  try {
    const hostname = new URL(endpoint).hostname.toLowerCase();
    return (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === 'host.docker.internal' ||
      hostname === 'dynamodb-local'
    );
  } catch {
    return false;
  }
}

function buildClientConfiguration(environment: AppEnvironment): DynamoDBClientConfig {
  const configuration: DynamoDBClientConfig = {
    region: environment.dynamoDb.region,
    endpoint: environment.dynamoDb.endpoint,
    maxAttempts: 1,
  };

  if (environment.dynamoDb.credentials) {
    configuration.credentials = environment.dynamoDb.credentials;
  } else if (isLocalEndpoint(environment.dynamoDb.endpoint)) {
    configuration.credentials = {
      accessKeyId: LOCAL_ACCESS_KEY,
      secretAccessKey: LOCAL_SECRET_KEY,
    };
  }

  return configuration;
}

export function createDynamoDBClient(
  environment: AppEnvironment = getEnvironment(),
): DynamoDBClient {
  return new DynamoDBClient(buildClientConfiguration(environment));
}

export function createDynamoDBDocumentClient(
  environment: AppEnvironment = getEnvironment(),
): DynamoDBDocumentClient {
  return DynamoDBDocumentClient.from(createDynamoDBClient(environment), {
    marshallOptions: {
      removeUndefinedValues: true,
      convertEmptyValues: false,
    },
    unmarshallOptions: {
      wrapNumbers: false,
    },
  });
}

export const dynamoDBDocumentClientProvider: Provider = {
  provide: DYNAMODB_DOCUMENT_CLIENT,
  useFactory: (): DynamoDBDocumentClient =>
    createDynamoDBDocumentClient(loadEnvironment()),
};

export const dynamoDBClientProvider: Provider = {
  provide: DYNAMODB_CLIENT,
  useFactory: (): DynamoDBClient => createDynamoDBClient(loadEnvironment()),
};

export const dynamoDbDocumentClientProvider = dynamoDBDocumentClientProvider;
export const dynamoDbClientProvider = dynamoDBClientProvider;
export const dynamoDBProvider = dynamoDBDocumentClientProvider;
export const dynamoDbProvider = dynamoDBDocumentClientProvider;
export const DynamoDBProvider = dynamoDBDocumentClientProvider;
export const DynamoDbProvider = dynamoDBDocumentClientProvider;
export const DYNAMODB_DOCUMENT_CLIENT_PROVIDER = dynamoDBDocumentClientProvider;
export const DYNAMODB_CLIENT_PROVIDER = dynamoDBClientProvider;
export const dynamoDBProviders: Provider[] = [dynamoDBDocumentClientProvider];
export const dynamoDbProviders = dynamoDBProviders;

@Module({
  providers: [dynamoDBDocumentClientProvider],
  exports: [DYNAMODB_DOCUMENT_CLIENT],
})
export class DynamoDbModule {}

export {
  DynamoDbModule as DynamoDBModule,
  DynamoDbModule as DynamoDbConfigModule,
};

export default dynamoDBDocumentClientProvider;
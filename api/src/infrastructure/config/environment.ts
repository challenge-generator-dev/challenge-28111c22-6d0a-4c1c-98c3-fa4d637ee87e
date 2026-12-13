import { config as loadDotenv } from 'dotenv';
import { ConfigurationError } from '../../shared/errors/application-errors';

export const DEFAULT_HTTP_PORT = 3000;
export const DEFAULT_AWS_REGION = 'us-east-1';
export const DEFAULT_DYNAMODB_ENDPOINT = 'http://localhost:8000';
export const DEFAULT_ORDERS_TABLE_NAME = 'orders';
export const DEFAULT_CUSTOMER_CREATED_AT_INDEX = 'customerId-createdAt-index';

export interface AwsCredentials {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
}

export interface DynamoDbEnvironment {
  region: string;
  endpoint: string;
  tableName: string;
  indexName: string;
  customerCreatedAtIndexName: string;
  credentials?: AwsCredentials;
}

export interface AppEnvironment {
  nodeEnv: string;
  port: number;
  httpPort: number;
  region: string;
  awsRegion: string;
  dynamoDbEndpoint: string;
  ordersTableName: string;
  dynamoDbTableName: string;
  ordersCustomerCreatedAtIndexName: string;
  dynamoDbCustomerCreatedAtIndexName: string;
  awsAccessKeyId?: string;
  awsSecretAccessKey?: string;
  awsSessionToken?: string;
  credentials?: AwsCredentials;
  dynamoDb: DynamoDbEnvironment;
}

export type Environment = AppEnvironment;
export type EnvironmentConfig = AppEnvironment;

let dotenvLoaded = false;
let cachedEnvironment: AppEnvironment | undefined;

function ensureDotenvLoaded(): void {
  if (dotenvLoaded) {
    return;
  }
  loadDotenv();
  dotenvLoaded = true;
}

function firstDefined(source: NodeJS.ProcessEnv, names: string[]): string | undefined {
  for (const name of names) {
    const value = source[name];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function parsePort(rawValue: string | undefined): number {
  if (rawValue === undefined) {
    return DEFAULT_HTTP_PORT;
  }
  const port = Number(rawValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new ConfigurationError('HTTP port must be an integer between 1 and 65535', {
      variable: 'PORT',
      value: rawValue,
    });
  }
  return port;
}

function parseEndpoint(rawValue: string | undefined): string {
  const endpoint = rawValue ?? DEFAULT_DYNAMODB_ENDPOINT;
  try {
    const parsed = new URL(endpoint);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Unsupported protocol');
    }
  } catch {
    throw new ConfigurationError('DynamoDB endpoint must be a valid HTTP or HTTPS URL', {
      variable: 'DYNAMODB_ENDPOINT',
      value: endpoint,
    });
  }
  return endpoint.replace(/\/+$/, '');
}

function parseName(
  rawValue: string | undefined,
  fallback: string,
  variable: string,
): string {
  const value = rawValue ?? fallback;
  if (value.length === 0 || value.length > 255) {
    throw new ConfigurationError(`${variable} must contain between 1 and 255 characters`, {
      variable,
      value,
    });
  }
  return value;
}

function readCredentials(source: NodeJS.ProcessEnv): AwsCredentials | undefined {
  const accessKeyId = firstDefined(source, ['AWS_ACCESS_KEY_ID', 'DYNAMODB_ACCESS_KEY_ID']);
  const secretAccessKey = firstDefined(source, [
    'AWS_SECRET_ACCESS_KEY',
    'DYNAMODB_SECRET_ACCESS_KEY',
  ]);
  const sessionToken = firstDefined(source, ['AWS_SESSION_TOKEN', 'DYNAMODB_SESSION_TOKEN']);

  if (!accessKeyId || !secretAccessKey) {
    return undefined;
  }

  return sessionToken
    ? { accessKeyId, secretAccessKey, sessionToken }
    : { accessKeyId, secretAccessKey };
}

export function loadEnvironment(
  source: NodeJS.ProcessEnv = process.env,
): AppEnvironment {
  ensureDotenvLoaded();

  const nodeEnv = firstDefined(source, ['NODE_ENV']) ?? 'development';
  const port = parsePort(firstDefined(source, ['PORT', 'HTTP_PORT', 'APP_PORT']));
  const region =
    firstDefined(source, ['AWS_REGION', 'AWS_DEFAULT_REGION', 'DYNAMODB_REGION']) ??
    DEFAULT_AWS_REGION;
  const endpoint = parseEndpoint(
    firstDefined(source, [
      'DYNAMODB_ENDPOINT',
      'DYNAMODB_ENDPOINT_URL',
      'AWS_ENDPOINT_URL_DYNAMODB',
    ]),
  );
  const tableName = parseName(
    firstDefined(source, [
      'ORDERS_TABLE_NAME',
      'DYNAMODB_TABLE_NAME',
      'DYNAMODB_ORDERS_TABLE',
      'TABLE_NAME',
    ]),
    DEFAULT_ORDERS_TABLE_NAME,
    'ORDERS_TABLE_NAME',
  );
  const indexName = parseName(
    firstDefined(source, [
      'ORDERS_CUSTOMER_CREATED_AT_INDEX',
      'DYNAMODB_CUSTOMER_CREATED_AT_INDEX',
      'DYNAMODB_INDEX_NAME',
      'ORDER_CUSTOMER_INDEX_NAME',
    ]),
    DEFAULT_CUSTOMER_CREATED_AT_INDEX,
    'ORDERS_CUSTOMER_CREATED_AT_INDEX',
  );
  const credentials = readCredentials(source);

  return {
    nodeEnv,
    port,
    httpPort: port,
    region,
    awsRegion: region,
    dynamoDbEndpoint: endpoint,
    ordersTableName: tableName,
    dynamoDbTableName: tableName,
    ordersCustomerCreatedAtIndexName: indexName,
    dynamoDbCustomerCreatedAtIndexName: indexName,
    awsAccessKeyId: credentials?.accessKeyId,
    awsSecretAccessKey: credentials?.secretAccessKey,
    awsSessionToken: credentials?.sessionToken,
    credentials,
    dynamoDb: {
      region,
      endpoint,
      tableName,
      indexName,
      customerCreatedAtIndexName: indexName,
      credentials,
    },
  };
}

export function getEnvironment(): AppEnvironment {
  if (!cachedEnvironment) {
    cachedEnvironment = loadEnvironment();
  }
  return cachedEnvironment;
}

export function resetEnvironmentCache(): void {
  cachedEnvironment = undefined;
}

export function validateEnvironment(
  source: Record<string, unknown> = process.env,
): AppEnvironment {
  const normalized: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(source)) {
    if (typeof value === 'string') {
      normalized[key] = value;
    }
  }
  return loadEnvironment(normalized);
}

export function configuration(): AppEnvironment {
  return getEnvironment();
}

export const loadEnv = loadEnvironment;
export const getEnv = getEnvironment;
export const getAppEnvironment = getEnvironment;
export const validateEnv = validateEnvironment;
export const resetEnvironment = resetEnvironmentCache;
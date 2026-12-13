import 'reflect-metadata';
import 'dotenv/config';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { AppExceptionFilter } from './infrastructure/http/filters/app-exception.filter';

const DEFAULT_HTTP_PORT = 3000;

function resolveHttpPort(): number {
  const configuredPort = process.env.PORT ?? process.env.HTTP_PORT;

  if (configuredPort === undefined || configuredPort.trim().length === 0) {
    return DEFAULT_HTTP_PORT;
  }

  const parsedPort = Number(configuredPort);

  if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65_535) {
    return DEFAULT_HTTP_PORT;
  }

  return parsedPort;
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: false,
      forbidNonWhitelisted: false,
      transformOptions: {
        enableImplicitConversion: true,
      },
      validationError: {
        target: false,
        value: false,
      },
    }),
  );

  app.useGlobalFilters(new AppExceptionFilter());
  app.enableShutdownHooks();

  const port = resolveHttpPort();
  await app.listen(port, '0.0.0.0');

  new Logger('Bootstrap').log(`Orders API listening on port ${port}`);
}

void bootstrap().catch((error: unknown) => {
  const detail =
    error instanceof Error ? (error.stack ?? error.message) : String(error);

  new Logger('Bootstrap').error(`Orders API failed to start: ${detail}`);
  process.exitCode = 1;
});
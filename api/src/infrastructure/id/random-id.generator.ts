import { randomUUID } from 'crypto';
import { Injectable } from '@nestjs/common';
import { IdGenerator } from '../../domain/port/id-generator';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class RandomIdGenerator implements IdGenerator {
  generate(): string {
    return this.createIdentifier();
  }

  generateId(): string {
    return this.generate();
  }

  nextId(): string {
    return this.generate();
  }

  private createIdentifier(): string {
    const identifier = randomUUID();

    if (!UUID_PATTERN.test(identifier)) {
      throw new Error(
        'The generated order identifier does not have a valid UUID format',
      );
    }

    return identifier;
  }
}
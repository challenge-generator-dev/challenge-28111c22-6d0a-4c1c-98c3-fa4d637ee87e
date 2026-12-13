// Comandos de entrada del dominio de órdenes. Llegan validados y normalizados
// para que los casos de uso no conozcan las reglas de formato del DTO HTTP.
import {
  InvalidOrderError,
} from '../../shared/errors/application-errors';
import {
  OrderChanges,
  OrderLineProps,
  OrderStatus,
  normalizeCurrency,
  normalizeOrderLineInput,
  normalizeOrderStatus,
} from './order';

export type { OrderChanges } from './order';

export type OrderLineInput = OrderLineProps;

export interface CreateOrderCommandInput {
  customerId: string;
  lines: OrderLineInput[];
  currency: string;
}

export interface UpdateOrderCommandInput {
  orderId: string;
  version: number;
  status?: OrderStatus;
  lines?: OrderLineInput[];
  currency?: string;
}

const MAX_COMMAND_LINES = 100;
const MAX_CUSTOMER_ID_LENGTH = 120;

function normalizeCustomerId(customerId: string): string {
  if (typeof customerId !== 'string' || customerId.trim().length === 0) {
    throw new InvalidOrderError('customerId is required', {
      field: 'customerId',
    });
  }
  const normalized = customerId.trim();
  if (normalized.length > MAX_CUSTOMER_ID_LENGTH) {
    throw new InvalidOrderError('customerId exceeds the maximum length', {
      field: 'customerId',
      maxLength: MAX_CUSTOMER_ID_LENGTH,
    });
  }
  return normalized;
}

function normalizeCommandLines(lines: OrderLineInput[]): OrderLineInput[] {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new InvalidOrderError('lines must contain at least one item', {
      field: 'lines',
    });
  }
  if (lines.length > MAX_COMMAND_LINES) {
    throw new InvalidOrderError('lines cannot contain more than 100 items', {
      field: 'lines',
      maxLines: MAX_COMMAND_LINES,
    });
  }
  return lines.map((line, index) => normalizeOrderLineInput(line, index));
}

/**
 * Entrada del caso de uso de creación. Ya llega validada y normalizada.
 */
export class CreateOrderCommand {
  private constructor(
    public readonly customerId: string,
    public readonly lines: ReadonlyArray<OrderLineInput>,
    public readonly currency: string,
  ) {}

  static create(input: CreateOrderCommandInput): CreateOrderCommand {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('Create order command is required');
    }
    return new CreateOrderCommand(
      normalizeCustomerId(input.customerId),
      normalizeCommandLines(input.lines),
      normalizeCurrency(input.currency),
    );
  }

  get lineCount(): number {
    return this.lines.length;
  }

  toLineInputs(): OrderLineInput[] {
    return this.lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    }));
  }
}

/**
 * Entrada del caso de uso de actualización. La versión esperada viaja de
 * forma explícita para que el adaptador aplique concurrencia optimista.
 */
export class UpdateOrderCommand {
  private constructor(
    public readonly orderId: string,
    public readonly expectedVersion: number,
    public readonly status: OrderStatus | undefined,
    public readonly lines: ReadonlyArray<OrderLineInput> | undefined,
    public readonly currency: string | undefined,
  ) {}

  static create(input: UpdateOrderCommandInput): UpdateOrderCommand {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('Update order command is required');
    }
    if (typeof input.orderId !== 'string' || input.orderId.trim().length === 0) {
      throw new InvalidOrderError('orderId is required', {
        field: 'orderId',
      });
    }
    if (!Number.isInteger(input.version) || input.version < 1) {
      throw new InvalidOrderError('version must be a positive integer', {
        field: 'version',
        value: input.version,
      });
    }

    const status =
      input.status === undefined
        ? undefined
        : normalizeOrderStatus(input.status);
    const lines =
      input.lines === undefined
        ? undefined
        : normalizeCommandLines(input.lines);
    const currency =
      input.currency === undefined
        ? undefined
        : normalizeCurrency(input.currency);

    return new UpdateOrderCommand(
      input.orderId.trim(),
      input.version,
      status,
      lines,
      currency,
    );
  }

  get version(): number {
    return this.expectedVersion;
  }

  get hasChanges(): boolean {
    return (
      this.status !== undefined ||
      this.lines !== undefined ||
      this.currency !== undefined
    );
  }

  toChanges(now?: Date): OrderChanges {
    return {
      status: this.status,
      lines:
        this.lines === undefined
          ? undefined
          : this.lines.map((line) => ({
              productId: line.productId,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
            })),
      currency: this.currency,
      now,
    };
  }
}
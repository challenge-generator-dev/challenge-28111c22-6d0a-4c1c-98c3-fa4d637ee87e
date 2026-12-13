import {
  InvalidOrderError,
  OrderVersionConflictError,
} from '../../shared/errors/application-errors';

export const ORDER_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PAID: 'PAID',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export const ORDER_STATUSES = Object.values(ORDER_STATUS);

export type KnownOrderStatus =
  (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
export type OrderStatus = string;

export interface OrderLineProps {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderPrimitives {
  orderId: string;
  customerId: string;
  lines: OrderLineProps[];
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  orderId: string;
  customerId: string;
  lines: Array<OrderLine | OrderLineProps>;
  currency: string;
  status?: OrderStatus;
  now?: Date;
}

export interface RehydrateOrderInput {
  orderId: string;
  customerId: string;
  lines: Array<OrderLine | OrderLineProps>;
  currency: string;
  status: OrderStatus;
  version: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface OrderChanges {
  status?: OrderStatus;
  lines?: Array<OrderLine | OrderLineProps>;
  currency?: string;
  now?: Date;
}

interface OrderState {
  orderId: string;
  customerId: string;
  lines: OrderLine[];
  currency: string;
  status: OrderStatus;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const MAX_ORDER_LINES = 100;
const MAX_IDENTIFIER_LENGTH = 120;
const MAX_PRODUCT_ID_LENGTH = 80;

/** Redondea importes a dos decimales sin usar aritmética de punto flotante directa. */
export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) {
    throw new InvalidOrderError('Amount must be a finite number', { value });
  }
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function normalizeCurrency(currency: string): string {
  if (typeof currency !== 'string' || currency.trim().length === 0) {
    throw new InvalidOrderError('Currency is required', { field: 'currency' });
  }
  const normalized = currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new InvalidOrderError(
      'Currency must be a three-letter ISO 4217 code',
      { field: 'currency', value: currency },
    );
  }
  return normalized;
}

export function normalizeOrderStatus(status: OrderStatus): OrderStatus {
  if (typeof status !== 'string' || status.trim().length === 0) {
    throw new InvalidOrderError('Order status cannot be empty', {
      field: 'status',
    });
  }
  const normalized = status.trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,31}$/.test(normalized)) {
    throw new InvalidOrderError('Order status has an invalid format', {
      field: 'status',
      value: status,
    });
  }
  return normalized;
}

function normalizeIdentifier(
  value: string,
  field: string,
  maxLength: number,
): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(field + ' is required', { field });
  }
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw new InvalidOrderError(field + ' exceeds the maximum length', {
      field,
      maxLength,
    });
  }
  return normalized;
}

function normalizeDate(value: Date | string, field: string): Date {
  const date =
    value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new InvalidOrderError(field + ' must be a valid date', {
      field,
      value,
    });
  }
  return date;
}

/**
 * Valida y normaliza una línea recibida desde la interfaz. Los importes se
 * redondean en el servidor; el cliente nunca decide el total de la orden.
 */
export function normalizeOrderLineInput(
  input: OrderLineProps,
  index = 0,
): OrderLineProps {
  if (input === null || typeof input !== 'object') {
    throw new InvalidOrderError('Order line is required', {
      field: 'lines[' + index + ']',
    });
  }
  const productId = normalizeIdentifier(
    input.productId,
    'lines[' + index + '].productId',
    MAX_PRODUCT_ID_LENGTH,
  );
  if (
    typeof input.quantity !== 'number' ||
    !Number.isFinite(input.quantity) ||
    input.quantity <= 0
  ) {
    throw new InvalidOrderError('Line quantity must be greater than zero', {
      field: 'lines[' + index + '].quantity',
      value: input.quantity,
    });
  }
  if (input.quantity > 1_000_000) {
    throw new InvalidOrderError('Line quantity exceeds the allowed maximum', {
      field: 'lines[' + index + '].quantity',
      value: input.quantity,
    });
  }
  if (
    typeof input.unitPrice !== 'number' ||
    !Number.isFinite(input.unitPrice) ||
    input.unitPrice < 0
  ) {
    throw new InvalidOrderError('Line unit price must be zero or greater', {
      field: 'lines[' + index + '].unitPrice',
      value: input.unitPrice,
    });
  }
  if (input.unitPrice > 1_000_000_000) {
    throw new InvalidOrderError('Line unit price exceeds the allowed maximum', {
      field: 'lines[' + index + '].unitPrice',
      value: input.unitPrice,
    });
  }
  return {
    productId,
    quantity: input.quantity,
    unitPrice: roundMoney(input.unitPrice),
  };
}

function normalizeLines(
  lines: Array<OrderLine | OrderLineProps>,
): OrderLine[] {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new InvalidOrderError('An order must contain at least one line', {
      field: 'lines',
    });
  }
  if (lines.length > MAX_ORDER_LINES) {
    throw new InvalidOrderError('An order cannot contain more than 100 lines', {
      field: 'lines',
      maxLines: MAX_ORDER_LINES,
    });
  }
  return lines.map((line, index) =>
    line instanceof OrderLine ? line : OrderLine.create(line, index),
  );
}

export class OrderLine {
  private constructor(private readonly props: OrderLineProps) {}

  static create(input: OrderLineProps, index = 0): OrderLine {
    return new OrderLine(normalizeOrderLineInput(input, index));
  }

  static fromPrimitives(input: OrderLineProps): OrderLine {
    return OrderLine.create(input);
  }

  get productId(): string {
    return this.props.productId;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  get unitPrice(): number {
    return this.props.unitPrice;
  }

  get subtotal(): number {
    return roundMoney(this.props.quantity * this.props.unitPrice);
  }

  toPrimitives(): OrderLineProps {
    return {
      productId: this.props.productId,
      quantity: this.props.quantity,
      unitPrice: this.props.unitPrice,
    };
  }

  equals(other: OrderLine): boolean {
    return (
      this.props.productId === other.props.productId &&
      this.props.quantity === other.props.quantity &&
      this.props.unitPrice === other.props.unitPrice
    );
  }
}

/**
 * Agregado Order. Mantiene las invariantes de negocio y la versión usada por
 * la concurrencia optimista; no conoce DynamoDB ni DTO HTTP. La persistencia
 * de cambios la resuelven los adaptadores del puerto de actualización.
 */
export class Order {
  private constructor(private state: OrderState) {}

  static create(input: CreateOrderInput): Order {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('Order creation input is required');
    }
    const now =
      input.now === undefined ? new Date() : normalizeDate(input.now, 'now');
    return new Order({
      orderId: normalizeIdentifier(
        input.orderId,
        'orderId',
        MAX_IDENTIFIER_LENGTH,
      ),
      customerId: normalizeIdentifier(
        input.customerId,
        'customerId',
        MAX_IDENTIFIER_LENGTH,
      ),
      lines: normalizeLines(input.lines),
      currency: normalizeCurrency(input.currency),
      status:
        input.status === undefined
          ? ORDER_STATUS.PENDING
          : normalizeOrderStatus(input.status),
      version: 1,
      createdAt: now,
      updatedAt: now,
    });
  }

  static rehydrate(input: RehydrateOrderInput): Order {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('Order rehydration input is required');
    }
    if (!Number.isInteger(input.version) || input.version < 1) {
      throw new InvalidOrderError('Order version must be a positive integer', {
        field: 'version',
        value: input.version,
      });
    }
    return new Order({
      orderId: normalizeIdentifier(
        input.orderId,
        'orderId',
        MAX_IDENTIFIER_LENGTH,
      ),
      customerId: normalizeIdentifier(
        input.customerId,
        'customerId',
        MAX_IDENTIFIER_LENGTH,
      ),
      lines: normalizeLines(input.lines),
      currency: normalizeCurrency(input.currency),
      status: normalizeOrderStatus(input.status),
      version: input.version,
      createdAt: normalizeDate(input.createdAt, 'createdAt'),
      updatedAt: normalizeDate(input.updatedAt, 'updatedAt'),
    });
  }

  static reconstitute(input: RehydrateOrderInput): Order {
    return Order.rehydrate(input);
  }

  static fromPrimitives(primitives: OrderPrimitives): Order {
    return Order.rehydrate({
      orderId: primitives.orderId,
      customerId: primitives.customerId,
      lines: primitives.lines,
      currency: primitives.currency,
      status: primitives.status,
      version: primitives.version,
      createdAt: primitives.createdAt,
      updatedAt: primitives.updatedAt,
    });
  }

  get orderId(): string {
    return this.state.orderId;
  }

  get customerId(): string {
    return this.state.customerId;
  }

  get lines(): OrderLine[] {
    return [...this.state.lines];
  }

  get currency(): string {
    return this.state.currency;
  }

  get status(): OrderStatus {
    return this.state.status;
  }

  get version(): number {
    return this.state.version;
  }

  get createdAt(): Date {
    return new Date(this.state.createdAt.getTime());
  }

  get updatedAt(): Date {
    return new Date(this.state.updatedAt.getTime());
  }

  get totalAmount(): number {
    return calculateOrderTotal(this.state.lines);
  }

  get lineCount(): number {
    return this.state.lines.length;
  }

  get isCancelled(): boolean {
    return this.state.status === ORDER_STATUS.CANCELLED;
  }

  belongsTo(customerId: string): boolean {
    return this.state.customerId === customerId;
  }

  assertVersion(expectedVersion: number): void {
    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
      throw new InvalidOrderError(
        'Expected version must be a positive integer',
        { field: 'version', value: expectedVersion },
      );
    }
    if (this.state.version !== expectedVersion) {
      throw new OrderVersionConflictError(
        this.state.orderId,
        expectedVersion,
        this.state.version,
      );
    }
  }

  /**
   * Aplica únicamente los cambios permitidos por la interfaz. Si no hay
   * cambios, la operación es idempotente y no incrementa la versión.
   */
  applyChanges(changes: OrderChanges): Order {
    if (changes === null || typeof changes !== 'object') {
      throw new InvalidOrderError('Order changes are required');
    }

    let changed = false;

    if (changes.status !== undefined && changes.status !== null) {
      this.state.status = normalizeOrderStatus(changes.status);
      changed = true;
    }
    if (changes.lines !== undefined && changes.lines !== null) {
      this.state.lines = normalizeLines(changes.lines);
      changed = true;
    }
    if (changes.currency !== undefined && changes.currency !== null) {
      this.state.currency = normalizeCurrency(changes.currency);
      changed = true;
    }

    if (!changed) {
      return this;
    }

    this.state.updatedAt =
      changes.now === undefined
        ? new Date()
        : normalizeDate(changes.now, 'now');
    this.state.version += 1;
    return this;
  }

  changeStatus(status: OrderStatus, now?: Date): Order {
    return this.applyChanges({ status, now });
  }

  toPrimitives(): OrderPrimitives {
    return {
      orderId: this.state.orderId,
      customerId: this.state.customerId,
      lines: this.state.lines.map((line) => line.toPrimitives()),
      totalAmount: this.totalAmount,
      currency: this.state.currency,
      status: this.state.status,
      version: this.state.version,
      createdAt: this.state.createdAt.toISOString(),
      updatedAt: this.state.updatedAt.toISOString(),
    };
  }

  toJSON(): OrderPrimitives {
    return this.toPrimitives();
  }
}

export function calculateOrderTotal(
  lines: Array<OrderLine | OrderLineProps>,
): number {
  const normalized = lines.map((line, index) =>
    line instanceof OrderLine ? line : OrderLine.create(line, index),
  );
  const total = normalized.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice,
    0,
  );
  return roundMoney(total);
}
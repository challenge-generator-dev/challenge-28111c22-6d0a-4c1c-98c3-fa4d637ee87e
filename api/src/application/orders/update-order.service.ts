import {
  Order,
  OrderChanges,
  OrderLineProps,
  OrderStatus,
} from '../../domain/model/order';
import { OrderReaderRepository } from '../../domain/port/order-reader.repository';
import { OrderUpdateRepository } from '../../domain/port/order-update.repository';
import {
  InvalidOrderError,
  OrderNotFoundError,
} from '../../shared/errors/application-errors';

// Transiciones de estado permitidas. Los estados terminales solo admiten
// permanecer en el mismo estado.
const ALLOWED_TRANSITIONS: Readonly<Record<string, ReadonlySet<string>>> = {
  PENDING: new Set(['PENDING', 'CONFIRMED', 'PROCESSING', 'PAID', 'CANCELLED']),
  CONFIRMED: new Set(['CONFIRMED', 'PROCESSING', 'PAID', 'SHIPPED', 'CANCELLED']),
  PROCESSING: new Set(['PROCESSING', 'PAID', 'SHIPPED', 'COMPLETED', 'CANCELLED']),
  PAID: new Set(['PAID', 'PROCESSING', 'SHIPPED', 'COMPLETED', 'CANCELLED']),
  SHIPPED: new Set(['SHIPPED', 'DELIVERED', 'COMPLETED']),
  DELIVERED: new Set(['DELIVERED', 'COMPLETED']),
  COMPLETED: new Set(['COMPLETED']),
  CANCELLED: new Set(['CANCELLED']),
  CANCELED: new Set(['CANCELED']),
};

const TERMINAL_STATUSES: ReadonlySet<string> = new Set([
  'CANCELLED',
  'CANCELED',
  'COMPLETED',
  'DELIVERED',
  'CLOSED',
  'REFUNDED',
]);

export class InvalidOrderTransitionError extends InvalidOrderError {
  constructor(orderId: string, currentStatus: string, nextStatus: string) {
    super(`Order ${orderId} cannot transition from ${currentStatus} to ${nextStatus}`, {
      orderId,
      currentStatus,
      nextStatus,
    });
  }
}

export class UpdateOrderService {
  private readonly orderReader: OrderReaderRepository;
  private readonly orderUpdater: OrderUpdateRepository;

  constructor(
    first: OrderReaderRepository | OrderUpdateRepository,
    second?: OrderReaderRepository | OrderUpdateRepository,
  ) {
    if (second === undefined) {
      this.orderReader = first as OrderReaderRepository;
      this.orderUpdater = first as OrderUpdateRepository;
      return;
    }

    const firstCanUpdate =
      typeof (first as OrderUpdateRepository).update === 'function';

    if (firstCanUpdate) {
      this.orderUpdater = first as OrderUpdateRepository;
      this.orderReader = second as OrderReaderRepository;
      return;
    }

    this.orderReader = first as OrderReaderRepository;
    this.orderUpdater = second as OrderUpdateRepository;
  }

  // Punto de entrada del caso de uso de actualización: valida, aplica las
  // transiciones permitidas y persiste con control de versión optimista.
  async applyUpdate(
    orderId: string,
    changes: OrderChanges,
    expectedVersion: number,
  ): Promise<Order> {
    const normalizedOrderId = this.normalizeOrderId(orderId);
    const normalizedExpectedVersion = this.normalizeExpectedVersion(expectedVersion);
    const normalizedChanges = this.normalizeChanges(changes);

    const current = await this.findCurrentOrder(normalizedOrderId);
    if (current === null) {
      throw new OrderNotFoundError(normalizedOrderId);
    }

    const currentPrimitives = current.toPrimitives();
    const nextStatus = normalizedChanges.status ?? currentPrimitives.status;

    this.assertTransitionAllowed(
      normalizedOrderId,
      currentPrimitives.status,
      nextStatus,
    );

    const nextOrder = Order.rehydrate({
      orderId: currentPrimitives.orderId,
      customerId: currentPrimitives.customerId,
      lines: normalizedChanges.lines ?? currentPrimitives.lines,
      currency: normalizedChanges.currency ?? currentPrimitives.currency,
      status: nextStatus,
      version: currentPrimitives.version + 1,
      createdAt: currentPrimitives.createdAt,
      updatedAt: normalizedChanges.now ?? new Date(),
    });

    return this.orderUpdater.update(nextOrder, normalizedExpectedVersion);
  }

  private async findCurrentOrder(orderId: string): Promise<Order | null> {
    const reader = this.orderReader as Partial<OrderReaderRepository> | undefined;
    if (reader !== undefined && typeof reader.findById === 'function') {
      return reader.findById(orderId);
    }

    const fallbackReader = this
      .orderUpdater as unknown as Partial<OrderReaderRepository>;
    if (typeof fallbackReader.findById === 'function') {
      return fallbackReader.findById(orderId);
    }

    throw new InvalidOrderError(
      'An order reader is required to validate the current state before updating',
    );
  }

  private normalizeOrderId(orderId: string): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new InvalidOrderError('orderId must be a non-empty string');
    }
    return orderId.trim();
  }

  private normalizeExpectedVersion(expectedVersion: number): number {
    if (
      typeof expectedVersion !== 'number' ||
      !Number.isInteger(expectedVersion) ||
      expectedVersion < 0
    ) {
      throw new InvalidOrderError(
        'expectedVersion must be a non-negative integer',
      );
    }
    return expectedVersion;
  }

  private normalizeChanges(changes: OrderChanges): OrderChanges {
    if (changes === null || typeof changes !== 'object') {
      throw new InvalidOrderError('The requested order changes are required');
    }

    const normalized: OrderChanges = {};

    if (changes.status !== undefined) {
      normalized.status = this.normalizeStatus(changes.status);
    }

    if (changes.lines !== undefined) {
      normalized.lines = this.normalizeLines(changes.lines);
    }

    if (changes.currency !== undefined) {
      normalized.currency = this.normalizeCurrency(changes.currency);
    }

    if (changes.now !== undefined) {
      if (!(changes.now instanceof Date) || Number.isNaN(changes.now.getTime())) {
        throw new InvalidOrderError('changes.now must be a valid Date');
      }
      normalized.now = new Date(changes.now.getTime());
    }

    if (
      normalized.status === undefined &&
      normalized.lines === undefined &&
      normalized.currency === undefined
    ) {
      throw new InvalidOrderError(
        'At least one of status, lines or currency must be provided',
      );
    }

    return normalized;
  }

  private normalizeStatus(status: OrderStatus): OrderStatus {
    if (typeof status !== 'string' || status.trim().length === 0) {
      throw new InvalidOrderError('status must be a non-empty string');
    }
    return status.trim().toUpperCase().replace(/[\s-]+/g, '_');
  }

  private normalizeCurrency(currency: string): string {
    if (typeof currency !== 'string' || currency.trim().length === 0) {
      throw new InvalidOrderError('currency must be a non-empty string');
    }

    const normalized = currency.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(normalized)) {
      throw new InvalidOrderError(
        'currency must be a three-letter ISO 4217 code',
      );
    }
    return normalized;
  }

  private normalizeLines(
    lines: Array<OrderLineProps | { toPrimitives(): OrderLineProps }>,
  ): OrderLineProps[] {
    if (!Array.isArray(lines) || lines.length === 0) {
      throw new InvalidOrderError('lines must contain at least one item');
    }

    return lines.map((line, index) => {
      const candidate =
        line !== null &&
        typeof line === 'object' &&
        typeof (line as { toPrimitives?: unknown }).toPrimitives === 'function'
          ? (line as { toPrimitives(): OrderLineProps }).toPrimitives()
          : (line as OrderLineProps);

      if (candidate === null || typeof candidate !== 'object') {
        throw new InvalidOrderError(`lines[${index}] must be an object`);
      }

      if (
        typeof candidate.productId !== 'string' ||
        candidate.productId.trim().length === 0
      ) {
        throw new InvalidOrderError(
          `lines[${index}].productId must be a non-empty string`,
        );
      }

      if (
        typeof candidate.quantity !== 'number' ||
        !Number.isFinite(candidate.quantity) ||
        candidate.quantity <= 0
      ) {
        throw new InvalidOrderError(
          `lines[${index}].quantity must be a positive number`,
        );
      }

      if (
        typeof candidate.unitPrice !== 'number' ||
        !Number.isFinite(candidate.unitPrice) ||
        candidate.unitPrice < 0
      ) {
        throw new InvalidOrderError(
          `lines[${index}].unitPrice must be a non-negative number`,
        );
      }

      return {
        productId: candidate.productId.trim(),
        quantity: candidate.quantity,
        unitPrice: candidate.unitPrice,
      };
    });
  }

  private assertTransitionAllowed(
    orderId: string,
    currentStatus: OrderStatus,
    nextStatus: OrderStatus,
  ): void {
    const from = this.normalizeStatus(currentStatus);
    const to = this.normalizeStatus(nextStatus);

    if (from === to) {
      return;
    }

    const allowedTargets = ALLOWED_TRANSITIONS[from];
    if (allowedTargets !== undefined) {
      if (!allowedTargets.has(to)) {
        throw new InvalidOrderTransitionError(orderId, from, to);
      }
      return;
    }

    if (TERMINAL_STATUSES.has(from)) {
      throw new InvalidOrderTransitionError(orderId, from, to);
    }
  }
}
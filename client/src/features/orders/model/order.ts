export interface OrderLineInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderLineResponse {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export type OrderLine = OrderLineResponse;
export type OrderStatus = string;

export const ORDER_STATUS_OPTIONS = ['PENDING', 'CONFIRMED', 'CANCELLED'] as const;
export type SuggestedOrderStatus = (typeof ORDER_STATUS_OPTIONS)[number];

export const DEFAULT_ORDER_CURRENCY = 'COP';
export const DEFAULT_ORDER_PAGE_SIZE = 20;

export interface Order {
  orderId: string;
  customerId: string;
  lines: OrderLineResponse[];
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  customerId: string;
  lines: OrderLineInput[];
  currency: string;
}

export interface UpdateOrderInput {
  version: number;
  status?: string;
  lines?: OrderLineInput[];
  currency?: string;
}

export interface OrderSearchCriteria {
  customerId: string;
  from?: string;
  to?: string;
  limit?: number;
  cursor?: string;
}

export interface OrderPage {
  items: Order[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface DeleteOrderResult {
  orderId: string;
  deleted: boolean;
}

export interface OrderDraftIssue {
  field: string;
  message: string;
}

export type OrderResponse = Order;
export type CreateOrderRequest = CreateOrderInput;
export type UpdateOrderRequest = UpdateOrderInput;
export type ListOrdersQuery = OrderSearchCriteria;
export type OrderPageResponse = OrderPage;
export type DeleteOrderResponse = DeleteOrderResult;
export type OrderFilters = OrderSearchCriteria;
export type CreateOrderCommand = CreateOrderInput;
export type UpdateOrderCommand = UpdateOrderInput;

export function createEmptyOrderLine(): OrderLineInput {
  return { productId: '', quantity: 1, unitPrice: 0 };
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getOrderLineSubtotal(line: OrderLineInput): number {
  if (
    !Number.isFinite(line.quantity) ||
    !Number.isFinite(line.unitPrice) ||
    line.quantity <= 0 ||
    line.unitPrice < 0
  ) {
    return 0;
  }

  return roundMoney(line.quantity * line.unitPrice);
}

export function calculateOrderTotal(lines: readonly OrderLineInput[]): number {
  return roundMoney(
    lines.reduce((total, line) => total + getOrderLineSubtotal(line), 0),
  );
}

export function normalizeOrderLine(line: OrderLineInput): OrderLineInput {
  return {
    productId: line.productId.trim(),
    quantity: Number.isFinite(line.quantity) ? line.quantity : 0,
    unitPrice: Number.isFinite(line.unitPrice) ? line.unitPrice : 0,
  };
}

export function validateOrderDraft(input: CreateOrderInput): OrderDraftIssue[] {
  const issues: OrderDraftIssue[] = [];

  if (!input.customerId.trim()) {
    issues.push({
      field: 'customerId',
      message: 'El identificador del cliente es obligatorio.',
    });
  }

  if (!/^[A-Za-z]{3}$/.test(input.currency.trim())) {
    issues.push({
      field: 'currency',
      message: 'La moneda debe usar un código ISO de tres letras.',
    });
  }

  if (!Array.isArray(input.lines) || input.lines.length === 0) {
    issues.push({
      field: 'lines',
      message: 'La orden debe contener al menos una línea.',
    });
    return issues;
  }

  input.lines.forEach((line, index) => {
    if (!line.productId.trim()) {
      issues.push({
        field: `lines.${index}.productId`,
        message: 'El producto es obligatorio.',
      });
    }

    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      issues.push({
        field: `lines.${index}.quantity`,
        message: 'La cantidad debe ser un entero mayor que cero.',
      });
    }

    if (!Number.isFinite(line.unitPrice) || line.unitPrice < 0) {
      issues.push({
        field: `lines.${index}.unitPrice`,
        message: 'El precio unitario debe ser un número mayor o igual que cero.',
      });
    }
  });

  return issues;
}

export function isValidOrderVersion(version: number): boolean {
  return Number.isInteger(version) && version > 0;
}

export function canEditOrder(order: Order): boolean {
  return order.status.trim().toUpperCase() !== 'CANCELLED';
}

export function formatOrderAmount(
  amount: number,
  currency: string,
  locale = 'es-CO',
): string {
  const normalizedCurrency = currency.trim().toUpperCase();

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: normalizedCurrency,
    }).format(amount);
  } catch {
    return `${normalizedCurrency} ${roundMoney(amount).toFixed(2)}`;
  }
}

export function formatOrderDate(isoDate: string, locale = 'es-CO'): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
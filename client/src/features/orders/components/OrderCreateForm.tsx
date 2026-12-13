// TODO(reto): archivo stubbeado; implementa los cuerpos.
// src/features/orders/components/OrderCreateForm.tsx
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { ReactElement } from 'react';

import type { Order, OrderLineInput } from '../model/order';
import type { OrdersGateway } from '../ports/orders-gateway';

export interface OrderCreateFormProps {
  gateway?: OrdersGateway;
  ordersGateway?: OrdersGateway;
  initialCustomerId?: string;
  customerId?: string;
  defaultCustomerId?: string;
  initialCurrency?: string;
  currency?: string;
  defaultCurrency?: string;
  onCreated?: (order: Order) => void;
  onOrderCreated?: (order: Order) => void;
  onSuccess?: (order: Order) => void;
  onCancel?: () => void;
  className?: string;
}

interface OrderLineDraft {
  key: string;
  productId: string;
  quantity: string;
  unitPrice: string;
}

let lineSequence = 0;

function createLineDraft(
  overrides: Partial<Omit<OrderLineDraft, 'key'>> = {},
): OrderLineDraft {
  lineSequence += 1;
  return {
    key: `create-order-line-${lineSequence}`,
    productId: '',
    quantity: '1',
    unitPrice: '0',
    ...overrides,
  };
}

function parseDecimal(value: string): number {
  return Number(value.trim().replace(',', '.'));
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error;
  }

  return fallback;
}

function normalizeLines(drafts: readonly OrderLineDraft[]): {
  lines: OrderLineInput[];
  issues: string[];
} {
  const lines: OrderLineInput[] = [];
  const issues: string[] = [];

  drafts.forEach((draft, index) => {
    const productId = draft.productId.trim();
    const quantity = parseDecimal(draft.quantity);
    const unitPrice = parseDecimal(draft.unitPrice);
    const lineLabel = `Línea ${index + 1}`;

    if (!productId) {
      issues.push(`${lineLabel}: ingresa el identificador del producto.`);
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      issues.push(`${lineLabel}: la cantidad debe ser mayor que cero.`);
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      issues.push(`${lineLabel}: el precio unitario no puede ser negativo.`);
    }

    if (
      productId &&
      Number.isFinite(quantity) &&
      quantity > 0 &&
      Number.isFinite(unitPrice) &&
      unitPrice >= 0
    ) {
      lines.push({ productId, quantity, unitPrice });
    }
  });

  if (drafts.length === 0) {
    issues.push('Agrega al menos una línea a la orden.');
  }

  return { lines, issues };
}

function calculateTotal(lines: readonly OrderLineInput[]): number {
  const total = lines.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice,
    0,
  );
  return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function OrderCreateForm(
  props: OrderCreateFormProps,
): ReactElement {
  throw new Error('TODO(reto): OrderCreateForm');
}

export default OrderCreateForm;
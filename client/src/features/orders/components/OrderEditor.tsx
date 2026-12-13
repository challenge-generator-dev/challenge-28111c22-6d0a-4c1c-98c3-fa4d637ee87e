// TODO(reto): archivo stubbeado; implementa los cuerpos.
// src/features/orders/components/OrderEditor.tsx
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { ReactElement } from 'react';

import type { Order, OrderLineInput } from '../model/order';
import type { OrdersGateway } from '../ports/orders-gateway';

export interface OrderEditorProps {
  gateway?: OrdersGateway;
  ordersGateway?: OrdersGateway;
  orderId?: string;
  order?: Order;
  initialOrder?: Order;
  onUpdated?: (order: Order) => void;
  onSaved?: (order: Order) => void;
  onSave?: (order: Order) => void;
  onOrderUpdated?: (order: Order) => void;
  onSuccess?: (order: Order) => void;
  onConflict?: (error: unknown) => void;
  onSaveError?: (error: unknown) => void;
  onCancel?: () => void;
  className?: string;
}

type LoadState = 'loading' | 'ready' | 'not-found' | 'error';

interface OrderLineDraft {
  key: string;
  productId: string;
  quantity: string;
  unitPrice: string;
}

let editorLineSequence = 0;

function nextDraftKey(): string {
  editorLineSequence += 1;
  return `editor-order-line-${editorLineSequence}`;
}

function orderToDrafts(order: Order | null): OrderLineDraft[] {
  if (!order || order.lines.length === 0) {
    return [
      {
        key: nextDraftKey(),
        productId: '',
        quantity: '1',
        unitPrice: '0',
      },
    ];
  }

  return order.lines.map((line) => ({
    key: nextDraftKey(),
    productId: line.productId,
    quantity: String(line.quantity),
    unitPrice: String(line.unitPrice),
  }));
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function errorText(error: unknown): string {
  if (!isRecord(error)) {
    return '';
  }

  const code = typeof error.code === 'string' ? error.code : '';
  const message = typeof error.message === 'string' ? error.message : '';
  return `${code} ${message}`;
}

function normalizeLines(drafts: readonly OrderLineDraft[]): {
  lines: OrderLineInput[];
  issues: string[];
} {
  const lines: OrderLineInput[] = [];
  const issues: string[] = [];

  if (drafts.length === 0) {
    return {
      lines,
      issues: ['La orden debe conservar al menos una línea.'],
    };
  }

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

  return { lines, issues };
}

export function OrderEditor(props: OrderEditorProps): ReactElement {
  throw new Error('TODO(reto): OrderEditor');
}

export default OrderEditor;
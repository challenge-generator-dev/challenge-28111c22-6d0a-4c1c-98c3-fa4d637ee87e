// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useId, useRef, useState } from 'react';
import type { Order } from '../model/order';
import {
  OrderNotFoundError,
  OrderVersionConflictError,
} from '../model/order-errors';
import type { OrdersGateway } from '../ports/orders-gateway';

export interface OrderDeleteActionProps {
  readonly order: Order;
  readonly gateway: OrdersGateway;
  readonly onDeleted?: (orderId: string) => void;
  readonly onError?: (error: unknown) => void;
  readonly disabled?: boolean;
  readonly className?: string;
}

type DeleteStatus = 'idle' | 'deleting' | 'success' | 'error';

function getDeleteErrorMessage(error: unknown, orderId: string): string {
  if (error instanceof OrderNotFoundError) {
    return `No se pudo eliminar la orden ${orderId}: la orden no existe o ya fue eliminada. Recarga el listado.`;
  }

  if (error instanceof OrderVersionConflictError) {
    const detail = error.message.trim();
    return `No se pudo eliminar la orden ${orderId} por un conflicto de versión. ${detail} Recarga el listado antes de reintentar.`;
  }

  if (error instanceof Error && error.message.trim()) {
    return `No se pudo eliminar la orden ${orderId}. ${error.message}`;
  }

  return `No se pudo eliminar la orden ${orderId}. Intenta nuevamente.`;
}

export function OrderDeleteAction({
  order,
  gateway,
  onDeleted,
  onError,
  disabled = false,
  className,
}: OrderDeleteActionProps): JSX.Element {
  throw new Error('TODO(reto): OrderDeleteAction');
}

export default OrderDeleteAction;
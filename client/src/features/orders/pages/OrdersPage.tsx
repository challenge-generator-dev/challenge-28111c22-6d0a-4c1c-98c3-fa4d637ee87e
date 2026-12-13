// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useState } from 'react';
import type { ComponentType } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';

import { OrderCreateForm } from '../components/OrderCreateForm';
import { OrderSearchFilters } from '../components/OrderSearchFilters';
import { OrdersTable } from '../components/OrdersTable';
import type { Order, OrderPage, OrderSearchCriteria } from '../model/order';
import type { OrdersGateway } from '../ports/orders-gateway';
import { useOrdersGateway } from '../ports/orders-gateway.context';
import {
  normalizeOrderSearchCriteria,
  ordersQueryKeys,
  useOrdersSearch,
} from '../hooks/useOrdersSearch';

const DEFAULT_LIST_PATH = '/orders';

export interface OrdersPageProps {
  readonly gateway?: OrdersGateway;
  readonly ordersGateway?: OrdersGateway;
  readonly initialCriteria?: OrderSearchCriteria;
  readonly initialCustomerId?: string;
  readonly customerId?: string;
  readonly listPath?: string;
  readonly className?: string;
}

interface OrderSearchFiltersAdapterProps {
  readonly criteria?: OrderSearchCriteria;
  readonly value?: OrderSearchCriteria;
  readonly initialCriteria?: OrderSearchCriteria;
  readonly isLoading?: boolean;
  readonly isSearching?: boolean;
  readonly onSearch?: (criteria?: OrderSearchCriteria) => void;
  readonly onSubmit?: (criteria?: OrderSearchCriteria) => void;
  readonly onApply?: (criteria?: OrderSearchCriteria) => void;
  readonly onCriteriaChange?: (criteria: OrderSearchCriteria) => void;
  readonly onChange?: (criteria: OrderSearchCriteria) => void;
}

interface OrdersTableAdapterProps {
  readonly orders: Order[];
  readonly items: Order[];
  readonly orderPage?: OrderPage;
  readonly criteria: OrderSearchCriteria;
  readonly gateway: OrdersGateway;
  readonly ordersGateway: OrdersGateway;
  readonly isLoading: boolean;
  readonly loading: boolean;
  readonly isFetching: boolean;
  readonly error: string | null;
  readonly errorMessage: string | null;
  readonly emptyMessage: string;
  readonly onRetry: () => void;
  readonly onRefresh: () => void;
  readonly onEdit: (order: Order | string) => void;
  readonly onEditOrder: (order: Order | string) => void;
  readonly onDeleted: (order: Order | string) => void;
  readonly onOrderDeleted: (order: Order | string) => void;
  readonly onDeleteSuccess: (order: Order | string) => void;
}

// La página es el contenedor: los componentes visuales se integran mediante
// el contrato que necesitan para coordinar búsqueda, tabla y acciones.
const SearchFilters =
  OrderSearchFilters as unknown as ComponentType<OrderSearchFiltersAdapterProps>;

const OrdersTableComponent =
  OrdersTable as unknown as ComponentType<OrdersTableAdapterProps>;

function isOrderSearchCriteria(value: unknown): value is OrderSearchCriteria {
  return typeof value === 'object' && value !== null && 'customerId' in value;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return 'No fue posible consultar las órdenes. Intenta nuevamente.';
}

function resolveOrderId(value: Order | string): string {
  return typeof value === 'string' ? value : value.orderId;
}

function createInitialCriteria(props: OrdersPageProps): OrderSearchCriteria {
  return normalizeOrderSearchCriteria({
    customerId:
      props.initialCriteria?.customerId ??
      props.initialCustomerId ??
      props.customerId ??
      '',
    from: props.initialCriteria?.from,
    to: props.initialCriteria?.to,
    limit: props.initialCriteria?.limit,
  });
}

export function OrdersPage(props: OrdersPageProps): import('react').JSX.Element | null {
  throw new Error('TODO(reto): OrdersPage');
}

export default OrdersPage;
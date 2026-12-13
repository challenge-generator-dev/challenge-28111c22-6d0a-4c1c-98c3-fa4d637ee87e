import { useCallback, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';

import { HttpClient } from '../../../shared/http/http-client';
import { HttpOrdersGateway } from '../adapters/orders-gateway.http';
import { OrderEditor } from '../components/OrderEditor';
import type { Order } from '../model/order';
import type { OrdersGateway } from '../ports/orders-gateway';
import { useOptionalOrdersGateway } from '../ports/orders-gateway.context';

export interface OrderEditPageProps {
  readonly gateway?: OrdersGateway;
  readonly ordersGateway?: OrdersGateway;
  readonly orderId?: string;
  readonly listPath?: string;
  readonly onSaved?: (order: Order) => void;
  readonly onCancel?: () => void;
  readonly className?: string;
}

const DEFAULT_LIST_PATH = '/orders';
const EDIT_ROUTE_PATTERN = /^(.*)\/[^/]+\/edit\/?$/i;

function normalizeInternalPath(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const path = value.trim();
  if (!path.startsWith('/') || path.startsWith('//')) {
    return null;
  }

  return path;
}

function readReturnPath(state: unknown): string | null {
  if (typeof state !== 'object' || state === null) {
    return null;
  }

  return normalizeInternalPath(
    (state as { readonly from?: unknown }).from,
  );
}

function deriveListPath(pathname: string): string {
  const match = EDIT_ROUTE_PATTERN.exec(pathname);
  return match?.[1] || DEFAULT_LIST_PATH;
}

function createFallbackGateway(): OrdersGateway {
  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL;
  const baseUrl =
    typeof configuredBaseUrl === 'string' && configuredBaseUrl.trim()
      ? configuredBaseUrl.trim()
      : 'http://localhost:3000';

  return new HttpOrdersGateway(new HttpClient({ baseUrl }));
}

const fallbackGateway = createFallbackGateway();

export function OrderEditPage(props: OrderEditPageProps) {
  const contextGateway = useOptionalOrdersGateway();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ orderId?: string; id?: string }>();

  const routeOrderId =
    params.orderId?.trim() || params.id?.trim() || '';
  const resolvedOrderId = props.orderId?.trim() || routeOrderId;
  const gateway: OrdersGateway =
    props.gateway ??
    props.ordersGateway ??
    contextGateway ??
    fallbackGateway;

  const destination = useMemo(
    () =>
      readReturnPath(location.state) ??
      normalizeInternalPath(props.listPath) ??
      deriveListPath(location.pathname),
    [location.pathname, location.state, props.listPath],
  );

  const handleSaved = useCallback(
    (order: Order) => {
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      props.onSaved?.(order);
      navigate(destination, {
        replace: true,
        state: { updatedOrderId: order.orderId },
      });
    },
    [destination, navigate, props.onSaved, queryClient],
  );

  const handleCancel = useCallback(() => {
    navigate(destination);
  }, [destination, navigate]);

  const rootClassName = ['order-edit-page', props.className]
    .filter(Boolean)
    .join(' ');

  if (!resolvedOrderId) {
    return (
      <main className={rootClassName}>
        <section
          className="order-edit-page__empty"
          aria-labelledby="order-edit-missing-title"
        >
          <p className="order-edit-page__eyebrow">Edición de órdenes</p>
          <h1 id="order-edit-missing-title">
            No se indicó una orden para editar
          </h1>
          <p>
            Abre la edición desde el listado para que la dirección incluya el
            identificador de la orden.
          </p>
          <Link className="button button--secondary" to={destination}>
            Volver al listado
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className={rootClassName}>
      <header className="order-edit-page__header">
        <p className="order-edit-page__eyebrow">Gestión de órdenes</p>
        <h1>Editar orden</h1>
        <p>
          Revisa los datos cargados, realiza los cambios necesarios y guarda la
          nueva versión. Si otra operación modificó la orden, deberás recargar
          antes de reintentar.
        </p>
      </header>

      <OrderEditor
        gateway={gateway}
        orderId={resolvedOrderId}
        onSaved={handleSaved}
        onCancel={handleCancel}
      />
    </main>
  );
}

export default OrderEditPage;
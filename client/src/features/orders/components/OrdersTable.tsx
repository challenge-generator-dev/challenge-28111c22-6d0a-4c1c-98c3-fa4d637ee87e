import type { Order } from '../model/order';
import type { OrdersGateway } from '../ports/orders-gateway';
import { OrderDeleteAction } from './OrderDeleteAction';

export interface OrdersTableProps {
  orders?: readonly Order[];
  items?: readonly Order[];
  data?: readonly Order[];
  gateway?: OrdersGateway;
  ordersGateway?: OrdersGateway;
  onEdit?: (order: Order) => void;
  onEditOrder?: (order: Order) => void;
  onDeleted?: (orderId: string) => void;
  onOrderDeleted?: (orderId: string) => void;
  onDeleteError?: (error: unknown) => void;
  onError?: (error: unknown) => void;
  isLoading?: boolean;
  loading?: boolean;
  error?: unknown;
  errorMessage?: string;
  emptyMessage?: string;
  caption?: string;
  className?: string;
}

const DEFAULT_LOCALE = 'es-CO';
const TABLE_COLUMN_COUNT = 8;

function formatAmount(amount: number, currency: string): string {
  const normalizedCurrency = currency.trim().toUpperCase();

  if (!/^[A-Z]{3}$/.test(normalizedCurrency)) {
    return `${currency} ${amount.toFixed(2)}`;
  }

  try {
    return new Intl.NumberFormat(DEFAULT_LOCALE, {
      style: 'currency',
      currency: normalizedCurrency,
    }).format(amount);
  } catch {
    return `${normalizedCurrency} ${amount.toFixed(2)}`;
  }
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error;
  }

  return 'No fue posible cargar las órdenes.';
}

function statusModifier(status: string): string {
  const normalized = status
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

  return normalized || 'unknown';
}

/**
 * Presenta las órdenes sin conocer el transporte. La edición se delega a la
 * página y la eliminación a su componente especializado.
 */
export function OrdersTable({
  orders,
  items,
  data,
  gateway,
  ordersGateway,
  onEdit,
  onEditOrder,
  onDeleted,
  onOrderDeleted,
  onDeleteError,
  onError,
  isLoading,
  loading,
  error,
  errorMessage,
  emptyMessage = 'No hay órdenes para los filtros seleccionados.',
  caption = 'Listado de órdenes',
  className,
}: OrdersTableProps) {
  const visibleOrders = orders ?? items ?? data ?? [];
  const resolvedGateway = gateway ?? ordersGateway;
  const editHandler = onEdit ?? onEditOrder;
  const isBusy = isLoading ?? loading ?? false;
  const rootClassName = ['orders-table', className]
    .filter(Boolean)
    .join(' ');

  const resolvedError =
    typeof errorMessage === 'string' && errorMessage.trim()
      ? errorMessage
      : error !== undefined && error !== null
        ? getErrorMessage(error)
        : null;

  const handleDeleted = (orderId: string) => {
    onDeleted?.(orderId);
    onOrderDeleted?.(orderId);
  };

  const handleDeleteError = (deleteError: unknown) => {
    onDeleteError?.(deleteError);
    onError?.(deleteError);
  };

  return (
    <section className={rootClassName} aria-label="Órdenes registradas">
      {resolvedError ? (
        <div className="orders-table__error" role="alert">
          {resolvedError}
        </div>
      ) : null}

      <div
        className="orders-table__responsive"
        role="region"
        aria-label="Tabla de órdenes"
        tabIndex={0}
      >
        <table className="orders-table__table" aria-busy={isBusy}>
          <caption className="orders-table__caption">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Orden</th>
              <th scope="col">Cliente</th>
              <th scope="col">Estado</th>
              <th scope="col">Líneas</th>
              <th scope="col">Total</th>
              <th scope="col">Versión</th>
              <th scope="col">Actualizada</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {isBusy && visibleOrders.length === 0 ? (
              <tr>
                <td
                  className="orders-table__feedback"
                  colSpan={TABLE_COLUMN_COUNT}
                >
                  <span role="status">Cargando órdenes…</span>
                </td>
              </tr>
            ) : null}

            {!isBusy && visibleOrders.length === 0 ? (
              <tr>
                <td
                  className="orders-table__feedback"
                  colSpan={TABLE_COLUMN_COUNT}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : null}

            {visibleOrders.map((order) => (
              <tr key={order.orderId} data-order-id={order.orderId}>
                <td data-label="Orden">
                  <code className="orders-table__identifier">
                    {order.orderId}
                  </code>
                </td>
                <td data-label="Cliente">{order.customerId}</td>
                <td data-label="Estado">
                  <span
                    className={`orders-table__status orders-table__status--${statusModifier(order.status)}`}
                  >
                    {order.status || 'Sin estado'}
                  </span>
                </td>
                <td data-label="Líneas">{order.lines.length}</td>
                <td data-label="Total">
                  {formatAmount(order.totalAmount, order.currency)}
                </td>
                <td data-label="Versión">{order.version}</td>
                <td data-label="Actualizada">
                  <time dateTime={order.updatedAt}>
                    {formatDate(order.updatedAt)}
                  </time>
                </td>
                <td data-label="Acciones">
                  <div className="orders-table__actions">
                    <button
                      type="button"
                      className="orders-table__edit"
                      onClick={() => editHandler?.(order)}
                      disabled={!editHandler || isBusy}
                      aria-label={`Editar orden ${order.orderId}`}
                    >
                      Editar
                    </button>

                    {resolvedGateway ? (
                      <OrderDeleteAction
                        order={order}
                        gateway={resolvedGateway}
                        onDeleted={handleDeleted}
                        onError={handleDeleteError}
                        disabled={isBusy}
                        className="orders-table__delete"
                      />
                    ) : (
                      <button
                        type="button"
                        className="orders-table__delete"
                        disabled
                        title="No hay un servicio de órdenes disponible para eliminar."
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default OrdersTable;
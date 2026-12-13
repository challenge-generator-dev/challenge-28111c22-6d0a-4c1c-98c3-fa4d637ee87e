import {
  createContext,
  createElement,
  useContext,
  useMemo,
  type Context,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  isOrdersGateway,
  type OrdersGateway,
} from './orders-gateway';

/**
 * Contexto de React que distribuye el puerto OrdersGateway por el árbol de
 * componentes. Las páginas y los formularios consumen esta abstracción, de
 * modo que el adaptador HTTP (fetch) solo se conoce en el punto de composición
 * de la aplicación y puede reemplazarse por un doble en las pruebas.
 */
export type OrdersGatewayContextValue = OrdersGateway | null;

export const OrdersGatewayContext: Context<OrdersGatewayContextValue> =
  createContext<OrdersGatewayContextValue>(null);

OrdersGatewayContext.displayName = 'OrdersGatewayContext';

export class OrdersGatewayContextError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OrdersGatewayContextError';
    Object.setPrototypeOf(this, OrdersGatewayContextError.prototype);
  }
}

export interface OrdersGatewayProviderProps {
  readonly gateway: OrdersGateway;
  readonly children: ReactNode;
}

export function OrdersGatewayProvider({
  gateway,
  children,
}: OrdersGatewayProviderProps): ReactElement {
  const value = useMemo<OrdersGateway>(() => {
    if (!isOrdersGateway(gateway)) {
      throw new OrdersGatewayContextError(
        'El gateway de órdenes provisto no implementa el contrato requerido: createOrder, listOrders, getOrder, updateOrder y deleteOrder.',
      );
    }
    return gateway;
  }, [gateway]);

  return createElement(
    OrdersGatewayContext.Provider,
    { value },
    children,
  );
}

/**
 * Devuelve el gateway inyectado y falla de inmediato si el componente se
 * renderiza fuera del provider. El fallo temprano evita errores silenciosos
 * donde una pantalla parecería funcionar sin acceso real a las órdenes.
 */
export function useOrdersGateway(): OrdersGateway {
  const gateway = useContext(OrdersGatewayContext);

  if (gateway === null) {
    throw new OrdersGatewayContextError(
      'useOrdersGateway debe utilizarse dentro de un OrdersGatewayProvider con un gateway válido.',
    );
  }

  return gateway;
}

/**
 * Variante opcional para componentes compartidos que admiten funcionar con un
 * gateway recibido por props o, cuando no se indica, con el del contexto.
 */
export function useOptionalOrdersGateway(): OrdersGatewayContextValue {
  return useContext(OrdersGatewayContext);
}

/**
 * Resuelve el gateway del contexto o un reemplazo explícito. Resulta útil en
 * pruebas de componentes presentacionales que reciben un doble por defecto.
 */
export function useOrdersGatewayOrDefault(
  fallback: OrdersGateway,
): OrdersGateway {
  const gateway = useContext(OrdersGatewayContext);
  return gateway ?? fallback;
}

export const useOrdersGatewayContext = useOrdersGateway;
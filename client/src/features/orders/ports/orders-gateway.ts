import type {
  CreateOrderInput,
  DeleteOrderResult,
  Order,
  OrderPage,
  OrderSearchCriteria,
  UpdateOrderInput,
} from '../model/order';

export const ORDERS_GATEWAY_OPERATIONS = [
  'createOrder',
  'listOrders',
  'getOrder',
  'updateOrder',
  'deleteOrder',
] as const;

export type OrdersGatewayOperation =
  (typeof ORDERS_GATEWAY_OPERATIONS)[number];

/**
 * Puerto de aplicación para las operaciones de órdenes. Los componentes React
 * dependen de este contrato y no del mecanismo HTTP ni de DynamoDB.
 *
 * Las implementaciones deben traducir sus fallos a OrderValidationError,
 * OrderNotFoundError, OrderVersionConflictError u OrdersGatewayError.
 */
export interface OrdersGateway {
  createOrder(input: CreateOrderInput): Promise<Order>;

  listOrders(criteria: OrderSearchCriteria): Promise<OrderPage>;

  getOrder(orderId: string): Promise<Order>;

  updateOrder(orderId: string, input: UpdateOrderInput): Promise<Order>;

  deleteOrder(orderId: string): Promise<DeleteOrderResult>;
}

export type OrdersGatewayPort = OrdersGateway;
export type OrdersGatewayFactory = () => OrdersGateway;

export function isOrdersGateway(value: unknown): value is OrdersGateway {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return ORDERS_GATEWAY_OPERATIONS.every(
    (operation) => typeof candidate[operation] === 'function',
  );
}
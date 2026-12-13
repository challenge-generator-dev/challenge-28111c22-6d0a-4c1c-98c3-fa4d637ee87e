import { Order } from '../model/order';

/**
 * Token de inyección del puerto de creación. Los módulos de infraestructura
 * lo enlazan con el adaptador concreto sin que la aplicación conozca DynamoDB.
 */
export const ORDER_CREATOR_REPOSITORY = 'ORDER_CREATOR_REPOSITORY';

/**
 * Puerto de escritura para el alta de una orden.
 *
 * El caso de uso entrega un agregado completo y el adaptador debe garantizar
 * que la creación no sobrescriba una orden existente. En DynamoDB esto se
 * traduce en una escritura condicional con attribute_not_exists(orderId).
 */
export interface OrderCreatorRepository {
  /**
   * Persiste una orden nueva.
   *
   * @throws OrderAlreadyExistsError si el identificador ya existe.
   * @throws PersistenceError si la operación de persistencia falla.
   */
  create(order: Order): Promise<void>;
}

/** Alias semántico para los módulos que prefieren nombres cortos de puerto. */
export type OrderCreatorPort = OrderCreatorRepository;

/**
 * Verifica en tiempo de ejecución que un proveedor implementa el puerto. Se
 * usa en las pruebas para fallar temprano cuando un doble está incompleto.
 */
export function isOrderCreatorRepository(
  value: unknown,
): value is OrderCreatorRepository {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as OrderCreatorRepository).create === 'function'
  );
}
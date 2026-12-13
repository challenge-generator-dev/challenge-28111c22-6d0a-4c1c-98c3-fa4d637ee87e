import { Order } from '../model/order';

/**
 * Puerto de salida para la actualización condicional de ordenes.
 *
 * La aplicación entrega el agregado ya modificado junto con la versión que
 * leyó previamente. El adaptador debe escribir una única vez y únicamente si
 * la versión almacenada coincide con la esperada; así se evita que dos
 * modificaciones concurrentes se sobrescriban sin ser detectadas.
 */
export interface OrderUpdateRepository {
  /**
   * Persiste una nueva versión de la orden usando concurrencia optimista.
   *
   * @param order agregado con los cambios y la versión ya incrementada.
   * @param expectedVersion versión que el adaptador debe encontrar almacenada.
   * @returns la representación persistida de la orden.
   * @throws OrderVersionConflictError cuando la versión almacenada no coincide.
   * @throws PersistenceError cuando el proveedor de persistencia falla.
   */
  update(order: Order, expectedVersion: number): Promise<Order>;
}

/** Alias de intención para los módulos que prefieren nombrar el puerto. */
export type OrderUpdatePort = OrderUpdateRepository;

/**
 * Permite reconocer el puerto en tiempo de ejecución sin acoplar la aplicación
 * a una implementación concreta de DynamoDB ni a un doble de pruebas.
 */
export function isOrderUpdateRepository(value: unknown): value is OrderUpdateRepository {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as OrderUpdateRepository).update === 'function'
  );
}
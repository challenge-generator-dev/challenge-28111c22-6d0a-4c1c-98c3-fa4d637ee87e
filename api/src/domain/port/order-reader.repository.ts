import { Order } from '../model/order';

/**
 * Token de inyección del puerto de lectura puntual. El caso de uso depende de
 * esta abstracción y no de GetCommand ni de la estructura del item persistido.
 */
export const ORDER_READER_REPOSITORY = 'ORDER_READER_REPOSITORY';

/**
 * Puerto para recuperar una orden por su identificador.
 *
 * Devuelve null cuando no existe para que la capa de aplicación decida si la
 * ausencia es un error de negocio; el adaptador nunca devuelve items crudos.
 */
export interface OrderReaderRepository {
  /**
   * Busca una orden por identificador.
   *
   * @param orderId identificador único de la orden.
   * @returns el agregado rehidratado o null si no existe.
   * @throws PersistenceError si la lectura no puede completarse.
   */
  findById(orderId: string): Promise<Order | null>;
}

/** Alias semántico para los módulos que prefieren nombres cortos de puerto. */
export type OrderReaderPort = OrderReaderRepository;

/**
 * Verifica en tiempo de ejecución que un proveedor implementa el puerto. Se
 * usa en las pruebas para fallar temprano cuando un doble está incompleto.
 */
export function isOrderReaderRepository(
  value: unknown,
): value is OrderReaderRepository {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as OrderReaderRepository).findById === 'function'
  );
}
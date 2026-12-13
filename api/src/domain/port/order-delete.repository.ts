/**
 * Puerto de salida para eliminar ordenes por su identificador.
 *
 * La operación devuelve false únicamente cuando la orden no existía. Los
 * fallos del proveedor, las credenciales o la configuración deben propagarse
 * como errores de persistencia para no confundirlos con una eliminación
 * exitosa ni ocultar problemas operativos.
 */
export interface OrderDeleteRepository {
  /**
   * Elimina la orden indicada sin exigir una lectura previa adicional.
   *
   * @param orderId identificador público y no vacío de la orden.
   * @returns true si existía y fue eliminada; false si no existía.
   * @throws PersistenceError cuando el proveedor no puede completar la operación.
   */
  delete(orderId: string): Promise<boolean>;
}

/** Alias de intención para inyección y composición de casos de uso. */
export type OrderDeletePort = OrderDeleteRepository;

/** Alias alternativo que mantiene explícita la responsabilidad del adaptador. */
export type OrderDeleterRepository = OrderDeleteRepository;

/**
 * Comprueba la forma mínima del puerto en tiempo de ejecución.
 *
 * No verifica una instancia concreta: cualquier adaptador o doble de pruebas
 * que implemente delete(orderId) puede participar en el caso de uso.
 */
export function isOrderDeleteRepository(value: unknown): value is OrderDeleteRepository {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as OrderDeleteRepository).delete === 'function'
  );
}
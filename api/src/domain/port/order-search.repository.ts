import {
  OrderPage,
  OrderPageRequest,
  OrderSearchCriteria,
} from '../model/order-queries';

/**
 * Nombre corto del value object de paginación usado por los adaptadores de
 * consulta. El contrato real permanece definido por el modelo de dominio.
 */
export type PageRequest = OrderPageRequest;

/**
 * Puerto de salida para consultas paginadas del historial de ordenes.
 *
 * La búsqueda se acota siempre por cliente y, opcionalmente, por un intervalo
 * de fechas. El cursor es opaco para la aplicación: cada adaptador lo traduce
 * a su mecanismo de continuación sin exponer claves internas al consumidor.
 */
export interface OrderSearchRepository {
  /**
   * Ejecuta una página de resultados sin recurrir a lecturas completas de la
   * tabla ni alterar el orden determinista definido por la persistencia.
   *
   * @param criteria cliente e intervalo temporal ya validados por dominio.
   * @param pageRequest tamaño de página y cursor opcional de continuación.
   * @returns ordenes encontradas y metadatos para solicitar la página siguiente.
   * @throws InvalidCursorError cuando el cursor no puede interpretarse.
   * @throws PersistenceError cuando la consulta no puede completarse.
   */
  search(criteria: OrderSearchCriteria, pageRequest: PageRequest): Promise<OrderPage>;
}

/** Alias de intención para inyección y pruebas de la capa de aplicación. */
export type OrderSearchPort = OrderSearchRepository;

/** Alias alternativo que describe al adaptador como buscador de ordenes. */
export type OrderSearcherRepository = OrderSearchRepository;

/**
 * Comprueba la superficie pública del puerto sin acoplarse a DynamoDB.
 */
export function isOrderSearchRepository(value: unknown): value is OrderSearchRepository {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as OrderSearchRepository).search === 'function'
  );
}
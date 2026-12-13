/**
 * Puerto de dominio para generar identificadores únicos de órdenes.
 *
 * Mantiene la generación de identificadores fuera de los casos de uso para
 * poder sustituirla por dobles deterministas en las pruebas.
 */
export interface IdGenerator {
  generate(): string;
}

export type IdGeneratorPort = IdGenerator;

export const ID_GENERATOR = Symbol('ID_GENERATOR');

export function isIdGenerator(value: unknown): value is IdGenerator {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as IdGenerator).generate === 'function'
  );
}
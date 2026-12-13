# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/application/orders/create-order.service.ts` — La pieza p1 (Validación de comandos y reglas de creación de ordenes, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/persistence/dynamodb/dynamo-order.repository.ts` — La pieza p2 (Persistencia condicional en DynamoDB y traducción de errores del SDK, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/orders/order-read.service.ts` — La pieza p4 (Consultas de dominio y semántica de recursos inexistentes, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/persistence/dynamodb/dynamo-order.reader.ts` — La pieza p5 (Lecturas GetItem y mapeo resiliente de items DynamoDB, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/persistence/dynamodb/dynamo-order.updater.ts` — La pieza p7 (Actualizaciones condicionales con UpdateItem, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/components/OrderCreateForm.tsx` — La pieza p3 (Formularios React con envío asíncrono y manejo de errores, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/components/OrderEditor.tsx` — La pieza p8 (Edición React con carga remota y conflictos de concurrencia, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/components/OrderDeleteAction.tsx` — La pieza p11 (Acciones destructivas React con confirmación y estado optimista controlado, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/features/orders/components/OrderSearchFilters.tsx` — absorbida: fuga de la pieza p3
- `client/src/features/orders/pages/OrdersPage.tsx` — absorbida: fuga de la pieza p3

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | DynamoDB |
| `client` | `client/` | chapter, support | client | React | React |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate` — componente `infra` (support).
3. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
4. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000):
  - `POST /orders`
  - `GET /orders`
  - `GET /orders/{orderId}`
  - `PUT /orders/{orderId}`
  - `DELETE /orders/{orderId}`
- `client` expone http (api: http://localhost:3000):
  - `POST /orders`
  - `GET /orders`
  - `GET /orders/{orderId}`
  - `PUT /orders/{orderId}`
  - `DELETE /orders/{orderId}`

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `api/src/acceptance/f1.test.ts` — `OrderCreatorRepository.save`: Se invoca `save` sobre `OrderCreatorRepository`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/acceptance/f2.test.ts` — `OrderReaderRepository.getById`: Se invoca `getById` sobre `OrderReaderRepository`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/infrastructure/http/dto/order.dto.ts` — `OrderResponseShape.toPrimitives`: Se invoca `toPrimitives` sobre `OrderResponseShape`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/infrastructure/http/mappers/order-http.mapper.ts` — `OrderHttpMapper.map`: Se invoca `map` sobre `OrderHttpMapper`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/infrastructure/http/mappers/order-http.mapper.ts` — `OrderHttpMapper.trim`: Se invoca `trim` sobre `OrderHttpMapper`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología React, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB desde la interfaz (corrida e2e matriz-6)

### Misión / candidato
Gestionar ordenes

### Reto
- Tema: Persistir ordenes en DynamoDB desde la interfaz
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de operaciones CRUD de ordenes en DynamoDB
- Tiempo estimado: 10 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial y persistencia de ordenes — objetivo: Configurar el entorno de desarrollo y permitir la creación y persistencia de ordenes en DynamoDB. — entregable (NO resolver): Entorno de desarrollo configurado y funcionalidad de creación y persistencia de ordenes implementada.
- Fase 2: Implementación de lectura y actualización de ordenes — objetivo: Implementar la funcionalidad para leer y actualizar ordenes en DynamoDB. — entregable (NO resolver): Funcionalidad de lectura y actualización de ordenes implementada.
- Fase 3: Implementación de eliminación de ordenes y versionado de infraestructura — objetivo: Implementar la funcionalidad para eliminar ordenes en DynamoDB y versionar la infraestructura utilizando Terraform. — entregable (NO resolver): Eliminación idempotente disponible desde la interfaz y cambio de infraestructura de ordenes entregado como un diff de Terraform versionado, revisable y validado.
- Fase 4: Optimización y pruebas de la implementación — objetivo: Optimizar la implementación y realizar pruebas exhaustivas de la funcionalidad CRUD de ordenes. — entregable (NO resolver): Consulta paginada de ordenes optimizada mediante un índice DynamoDB, suite de regresión CRUD con escenarios de fallo y documentación operativa verificable.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1189.0",
    "@aws-sdk/lib-dynamodb": "3.1189.0",
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "class-transformer": "0.5.1",
    "class-validator": "0.15.1",
    "dotenv": "18.0.10",
    "express": "5.3.0",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/shared/errors/application-errors.ts ===
// Jerarquía de errores esperados de la aplicación. Los adaptadores de entrada
// los traducen a respuestas HTTP sin conocer la tecnología que originó la falla.
// Los adaptadores de salida conservan la causa técnica solo para logs.

export type ErrorDetails = Record<string, unknown>;

export interface ApplicationErrorOptions {
  cause?: unknown;
  details?: ErrorDetails;
}

export interface ErrorResponseBody {
  statusCode: number;
  code: string;
  message: string;
  details?: ErrorDetails;
}

export abstract class ApplicationError extends Error {
  abstract readonly code: string;
  abstract readonly httpStatus: number;

  readonly details?: ErrorDetails;
  expose: boolean;

  protected constructor(message: string, options: ApplicationErrorOptions = {}) {
    super(message);
    this.name = new.target.name;
    this.details = options.details;
    this.expose = true;
    if (options.cause !== undefined) {
      this.cause = options.cause;
    }
    Object.setPrototypeOf(this, new.target.prototype);
    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this);
    }
  }

  toResponse(): ErrorResponseBody {
    const body: ErrorResponseBody = {
      statusCode: this.httpStatus,
      code: this.code,
      message: this.expose ? this.message : 'Unexpected application error',
    };
    if (this.details !== undefined) {
      body.details = this.details;
    }
    return body;
  }

  toJSON(): ErrorResponseBody {
    return this.toResponse();
  }
}

/** Error de validación de invariantes del agregado Order. */
export class InvalidOrderError extends ApplicationError {
  readonly code = 'INVALID_ORDER';
  readonly httpStatus = 400;

  constructor(message: string, details?: ErrorDetails, cause?: unknown) {
    super(message, { details, cause });
  }
}

/**
 * Error de validación de entrada genérica (identificadores, parámetros de
 * caso de uso). Se responde como 400 y no expone detalles internos.
 */
export class ValidationError extends ApplicationError {
  readonly code = 'VALIDATION_ERROR';
  readonly httpStatus = 400;

  constructor(message: string, details?: ErrorDetails) {
    super(message, { details });
  }
}

/** La orden solicitada no existe o fue eliminada previamente. */
export class OrderNotFoundError extends ApplicationError {
  readonly code = 'ORDER_NOT_FOUND';
  readonly httpStatus = 404;
  readonly orderId: string;

  constructor(orderId: string) {
    super('Order ' + orderId + ' was not found', { details: { orderId } });
    this.orderId = orderId;
  }
}

/** Intento de crear una orden cuyo identificador ya está reservado. */
export class OrderAlreadyExistsError extends ApplicationError {
  readonly code = 'ORDER_ALREADY_EXISTS';
  readonly httpStatus = 409;
  readonly orderId: string;

  constructor(orderId: string) {
    super('Order ' + orderId + ' already exists', { details: { orderId } });
    this.orderId = orderId;
  }
}

/** La versión enviada por el cliente no coincide con la versión persistida. */
export class OrderVersionConflictError extends ApplicationError {
  readonly code = 'ORDER_VERSION_CONFLICT';
  readonly httpStatus = 409;
  readonly orderId: string;
  readonly expectedVersion: number;
  readonly currentVersion?: number;

  constructor(orderId: string, expectedVersion: number, currentVersion?: number) {
    const suffix =
      currentVersion === undefined
        ? ''
        : ' (current version is ' + currentVersion + ')';
    super(
      'Order ' +
        orderId +
        ' cannot be updated with expected version ' +
        expectedVersion +
        suffix,
      {
        details: {
          orderId,
          expectedVersion,
          ...(currentVersion === undefined ? {} : { currentVersion }),
        },
      },
    );
    this.orderId = orderId;
    this.expectedVersion = expectedVersion;
    this.currentVersion = currentVersion;
  }
}

/** Criterios de búsqueda o paginación inválidos. */
export class InvalidOrderQueryError extends ApplicationError {
  readonly code = 'INVALID_ORDER_QUERY';
  readonly httpStatus = 400;

  constructor(message: string, details?: ErrorDetails) {
    super(message, { details });
  }
}

/** El cursor recibido no es un cursor opaco emitido por la aplicación. */
export class InvalidCursorError extends ApplicationError {
  readonly code = 'INVALID_CURSOR';
  readonly httpStatus = 400;

  constructor(
    message = 'The pagination cursor is not valid',
    details: ErrorDetails = {},
  ) {
    super(message, { details });
  }
}

/**
 * Falla de infraestructura de persistencia. La causa se conserva para logs,
 * pero nunca se expone al cliente.
 */
export class PersistenceError extends ApplicationError {
  readonly code = 'PERSISTENCE_ERROR';
  readonly httpStatus = 500;
  readonly operation: string;

  constructor(operation: string, cause?: unknown) {
    super('Persistence operation failed: ' + operation, {
      cause,
      details: { operation },
    });
    this.expose = false;
    this.operation = operation;
  }
}

/** Configuración requerida ausente. Se valida al primer uso, no al arrancar. */
export class ConfigurationError extends ApplicationError {
  readonly code = 'CONFIGURATION_ERROR';
  readonly httpStatus = 500;

  constructor(message: string, details?: ErrorDetails) {
    super(message, { details });
    this.expose = false;
  }
}

export function isApplicationError(value: unknown): value is ApplicationError {
  return value instanceof ApplicationError;
}

export function toErrorResponse(error: unknown): ErrorResponseBody {
  if (isApplicationError(error)) {
    return error.toResponse();
  }
  return {
    statusCode: 500,
    code: 'INTERNAL_ERROR',
    message: 'Unexpected application error',
  };
}

// === ARCHIVO: api/src/domain/model/order.ts ===
import {
  InvalidOrderError,
  OrderVersionConflictError,
} from '../../shared/errors/application-errors';

export const ORDER_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PAID: 'PAID',
  PROCESSING: 'PROCESSING',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export const ORDER_STATUSES = Object.values(ORDER_STATUS);

export type KnownOrderStatus =
  (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
export type OrderStatus = string;

export interface OrderLineProps {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderPrimitives {
  orderId: string;
  customerId: string;
  lines: OrderLineProps[];
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  orderId: string;
  customerId: string;
  lines: Array<OrderLine | OrderLineProps>;
  currency: string;
  status?: OrderStatus;
  now?: Date;
}

export interface RehydrateOrderInput {
  orderId: string;
  customerId: string;
  lines: Array<OrderLine | OrderLineProps>;
  currency: string;
  status: OrderStatus;
  version: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface OrderChanges {
  status?: OrderStatus;
  lines?: Array<OrderLine | OrderLineProps>;
  currency?: string;
  now?: Date;
}

interface OrderState {
  orderId: string;
  customerId: string;
  lines: OrderLine[];
  currency: string;
  status: OrderStatus;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const MAX_ORDER_LINES = 100;
const MAX_IDENTIFIER_LENGTH = 120;
const MAX_PRODUCT_ID_LENGTH = 80;

/** Redondea importes a dos decimales sin usar aritmética de punto flotante directa. */
export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) {
    throw new InvalidOrderError('Amount must be a finite number', { value });
  }
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function normalizeCurrency(currency: string): string {
  if (typeof currency !== 'string' || currency.trim().length === 0) {
    throw new InvalidOrderError('Currency is required', { field: 'currency' });
  }
  const normalized = currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new InvalidOrderError(
      'Currency must be a three-letter ISO 4217 code',
      { field: 'currency', value: currency },
    );
  }
  return normalized;
}

export function normalizeOrderStatus(status: OrderStatus): OrderStatus {
  if (typeof status !== 'string' || status.trim().length === 0) {
    throw new InvalidOrderError('Order status cannot be empty', {
      field: 'status',
    });
  }
  const normalized = status.trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{1,31}$/.test(normalized)) {
    throw new InvalidOrderError('Order status has an invalid format', {
      field: 'status',
      value: status,
    });
  }
  return normalized;
}

function normalizeIdentifier(
  value: string,
  field: string,
  maxLength: number,
): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidOrderError(field + ' is required', { field });
  }
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw new InvalidOrderError(field + ' exceeds the maximum length', {
      field,
      maxLength,
    });
  }
  return normalized;
}

function normalizeDate(value: Date | string, field: string): Date {
  const date =
    value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new InvalidOrderError(field + ' must be a valid date', {
      field,
      value,
    });
  }
  return date;
}

/**
 * Valida y normaliza una línea recibida desde la interfaz. Los importes se
 * redondean en el servidor; el cliente nunca decide el total de la orden.
 */
export function normalizeOrderLineInput(
  input: OrderLineProps,
  index = 0,
): OrderLineProps {
  if (input === null || typeof input !== 'object') {
    throw new InvalidOrderError('Order line is required', {
      field: 'lines[' + index + ']',
    });
  }
  const productId = normalizeIdentifier(
    input.productId,
    'lines[' + index + '].productId',
    MAX_PRODUCT_ID_LENGTH,
  );
  if (
    typeof input.quantity !== 'number' ||
    !Number.isFinite(input.quantity) ||
    input.quantity <= 0
  ) {
    throw new InvalidOrderError('Line quantity must be greater than zero', {
      field: 'lines[' + index + '].quantity',
      value: input.quantity,
    });
  }
  if (input.quantity > 1_000_000) {
    throw new InvalidOrderError('Line quantity exceeds the allowed maximum', {
      field: 'lines[' + index + '].quantity',
      value: input.quantity,
    });
  }
  if (
    typeof input.unitPrice !== 'number' ||
    !Number.isFinite(input.unitPrice) ||
    input.unitPrice < 0
  ) {
    throw new InvalidOrderError('Line unit price must be zero or greater', {
      field: 'lines[' + index + '].unitPrice',
      value: input.unitPrice,
    });
  }
  if (input.unitPrice > 1_000_000_000) {
    throw new InvalidOrderError('Line unit price exceeds the allowed maximum', {
      field: 'lines[' + index + '].unitPrice',
      value: input.unitPrice,
    });
  }
  return {
    productId,
    quantity: input.quantity,
    unitPrice: roundMoney(input.unitPrice),
  };
}

function normalizeLines(
  lines: Array<OrderLine | OrderLineProps>,
): OrderLine[] {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new InvalidOrderError('An order must contain at least one line', {
      field: 'lines',
    });
  }
  if (lines.length > MAX_ORDER_LINES) {
    throw new InvalidOrderError('An order cannot contain more than 100 lines', {
      field: 'lines',
      maxLines: MAX_ORDER_LINES,
    });
  }
  return lines.map((line, index) =>
    line instanceof OrderLine ? line : OrderLine.create(line, index),
  );
}

export class OrderLine {
  private constructor(private readonly props: OrderLineProps) {}

  static create(input: OrderLineProps, index = 0): OrderLine {
    return new OrderLine(normalizeOrderLineInput(input, index));
  }

  static fromPrimitives(input: OrderLineProps): OrderLine {
    return OrderLine.create(input);
  }

  get productId(): string {
    return this.props.productId;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  get unitPrice(): number {
    return this.props.unitPrice;
  }

  get subtotal(): number {
    return roundMoney(this.props.quantity * this.props.unitPrice);
  }

  toPrimitives(): OrderLineProps {
    return {
      productId: this.props.productId,
      quantity: this.props.quantity,
      unitPrice: this.props.unitPrice,
    };
  }

  equals(other: OrderLine): boolean {
    return (
      this.props.productId === other.props.productId &&
      this.props.quantity === other.props.quantity &&
      this.props.unitPrice === other.props.unitPrice
    );
  }
}

/**
 * Agregado Order. Mantiene las invariantes de negocio y la versión usada por
 * la concurrencia optimista; no conoce DynamoDB ni DTO HTTP. La persistencia
 * de cambios la resuelven los adaptadores del puerto de actualización.
 */
export class Order {
  private constructor(private state: OrderState) {}

  static create(input: CreateOrderInput): Order {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('Order creation input is required');
    }
    const now =
      input.now === undefined ? new Date() : normalizeDate(input.now, 'now');
    return new Order({
      orderId: normalizeIdentifier(
        input.orderId,
        'orderId',
        MAX_IDENTIFIER_LENGTH,
      ),
      customerId: normalizeIdentifier(
        input.customerId,
        'customerId',
        MAX_IDENTIFIER_LENGTH,
      ),
      lines: normalizeLines(input.lines),
      currency: normalizeCurrency(input.currency),
      status:
        input.status === undefined
          ? ORDER_STATUS.PENDING
          : normalizeOrderStatus(input.status),
      version: 1,
      createdAt: now,
      updatedAt: now,
    });
  }

  static rehydrate(input: RehydrateOrderInput): Order {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('Order rehydration input is required');
    }
    if (!Number.isInteger(input.version) || input.version < 1) {
      throw new InvalidOrderError('Order version must be a positive integer', {
        field: 'version',
        value: input.version,
      });
    }
    return new Order({
      orderId: normalizeIdentifier(
        input.orderId,
        'orderId',
        MAX_IDENTIFIER_LENGTH,
      ),
      customerId: normalizeIdentifier(
        input.customerId,
        'customerId',
        MAX_IDENTIFIER_LENGTH,
      ),
      lines: normalizeLines(input.lines),
      currency: normalizeCurrency(input.currency),
      status: normalizeOrderStatus(input.status),
      version: input.version,
      createdAt: normalizeDate(input.createdAt, 'createdAt'),
      updatedAt: normalizeDate(input.updatedAt, 'updatedAt'),
    });
  }

  static reconstitute(input: RehydrateOrderInput): Order {
    return Order.rehydrate(input);
  }

  static fromPrimitives(primitives: OrderPrimitives): Order {
    return Order.rehydrate({
      orderId: primitives.orderId,
      customerId: primitives.customerId,
      lines: primitives.lines,
      currency: primitives.currency,
      status: primitives.status,
      version: primitives.version,
      createdAt: primitives.createdAt,
      updatedAt: primitives.updatedAt,
    });
  }

  get orderId(): string {
    return this.state.orderId;
  }

  get customerId(): string {
    return this.state.customerId;
  }

  get lines(): OrderLine[] {
    return [...this.state.lines];
  }

  get currency(): string {
    return this.state.currency;
  }

  get status(): OrderStatus {
    return this.state.status;
  }

  get version(): number {
    return this.state.version;
  }

  get createdAt(): Date {
    return new Date(this.state.createdAt.getTime());
  }

  get updatedAt(): Date {
    return new Date(this.state.updatedAt.getTime());
  }

  get totalAmount(): number {
    return calculateOrderTotal(this.state.lines);
  }

  get lineCount(): number {
    return this.state.lines.length;
  }

  get isCancelled(): boolean {
    return this.state.status === ORDER_STATUS.CANCELLED;
  }

  belongsTo(customerId: string): boolean {
    return this.state.customerId === customerId;
  }

  assertVersion(expectedVersion: number): void {
    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
      throw new InvalidOrderError(
        'Expected version must be a positive integer',
        { field: 'version', value: expectedVersion },
      );
    }
    if (this.state.version !== expectedVersion) {
      throw new OrderVersionConflictError(
        this.state.orderId,
        expectedVersion,
        this.state.version,
      );
    }
  }

  /**
   * Aplica únicamente los cambios permitidos por la interfaz. Si no hay
   * cambios, la operación es idempotente y no incrementa la versión.
   */
  applyChanges(changes: OrderChanges): Order {
    if (changes === null || typeof changes !== 'object') {
      throw new InvalidOrderError('Order changes are required');
    }

    let changed = false;

    if (changes.status !== undefined && changes.status !== null) {
      this.state.status = normalizeOrderStatus(changes.status);
      changed = true;
    }
    if (changes.lines !== undefined && changes.lines !== null) {
      this.state.lines = normalizeLines(changes.lines);
      changed = true;
    }
    if (changes.currency !== undefined && changes.currency !== null) {
      this.state.currency = normalizeCurrency(changes.currency);
      changed = true;
    }

    if (!changed) {
      return this;
    }

    this.state.updatedAt =
      changes.now === undefined
        ? new Date()
        : normalizeDate(changes.now, 'now');
    this.state.version += 1;
    return this;
  }

  changeStatus(status: OrderStatus, now?: Date): Order {
    return this.applyChanges({ status, now });
  }

  toPrimitives(): OrderPrimitives {
    return {
      orderId: this.state.orderId,
      customerId: this.state.customerId,
      lines: this.state.lines.map((line) => line.toPrimitives()),
      totalAmount: this.totalAmount,
      currency: this.state.currency,
      status: this.state.status,
      version: this.state.version,
      createdAt: this.state.createdAt.toISOString(),
      updatedAt: this.state.updatedAt.toISOString(),
    };
  }

  toJSON(): OrderPrimitives {
    return this.toPrimitives();
  }
}

export function calculateOrderTotal(
  lines: Array<OrderLine | OrderLineProps>,
): number {
  const normalized = lines.map((line, index) =>
    line instanceof OrderLine ? line : OrderLine.create(line, index),
  );
  const total = normalized.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice,
    0,
  );
  return roundMoney(total);
}

// === ARCHIVO: api/src/domain/model/order-commands.ts ===
// Comandos de entrada del dominio de órdenes. Llegan validados y normalizados
// para que los casos de uso no conozcan las reglas de formato del DTO HTTP.
import {
  InvalidOrderError,
} from '../../shared/errors/application-errors';
import {
  OrderChanges,
  OrderLineProps,
  OrderStatus,
  normalizeCurrency,
  normalizeOrderLineInput,
  normalizeOrderStatus,
} from './order';

export type { OrderChanges } from './order';

export type OrderLineInput = OrderLineProps;

export interface CreateOrderCommandInput {
  customerId: string;
  lines: OrderLineInput[];
  currency: string;
}

export interface UpdateOrderCommandInput {
  orderId: string;
  version: number;
  status?: OrderStatus;
  lines?: OrderLineInput[];
  currency?: string;
}

const MAX_COMMAND_LINES = 100;
const MAX_CUSTOMER_ID_LENGTH = 120;

function normalizeCustomerId(customerId: string): string {
  if (typeof customerId !== 'string' || customerId.trim().length === 0) {
    throw new InvalidOrderError('customerId is required', {
      field: 'customerId',
    });
  }
  const normalized = customerId.trim();
  if (normalized.length > MAX_CUSTOMER_ID_LENGTH) {
    throw new InvalidOrderError('customerId exceeds the maximum length', {
      field: 'customerId',
      maxLength: MAX_CUSTOMER_ID_LENGTH,
    });
  }
  return normalized;
}

function normalizeCommandLines(lines: OrderLineInput[]): OrderLineInput[] {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new InvalidOrderError('lines must contain at least one item', {
      field: 'lines',
    });
  }
  if (lines.length > MAX_COMMAND_LINES) {
    throw new InvalidOrderError('lines cannot contain more than 100 items', {
      field: 'lines',
      maxLines: MAX_COMMAND_LINES,
    });
  }
  return lines.map((line, index) => normalizeOrderLineInput(line, index));
}

/**
 * Entrada del caso de uso de creación. Ya llega validada y normalizada.
 */
export class CreateOrderCommand {
  private constructor(
    public readonly customerId: string,
    public readonly lines: ReadonlyArray<OrderLineInput>,
    public readonly currency: string,
  ) {}

  static create(input: CreateOrderCommandInput): CreateOrderCommand {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('Create order command is required');
    }
    return new CreateOrderCommand(
      normalizeCustomerId(input.customerId),
      normalizeCommandLines(input.lines),
      normalizeCurrency(input.currency),
    );
  }

  get lineCount(): number {
    return this.lines.length;
  }

  toLineInputs(): OrderLineInput[] {
    return this.lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    }));
  }
}

/**
 * Entrada del caso de uso de actualización. La versión esperada viaja de
 * forma explícita para que el adaptador aplique concurrencia optimista.
 */
export class UpdateOrderCommand {
  private constructor(
    public readonly orderId: string,
    public readonly expectedVersion: number,
    public readonly status: OrderStatus | undefined,
    public readonly lines: ReadonlyArray<OrderLineInput> | undefined,
    public readonly currency: string | undefined,
  ) {}

  static create(input: UpdateOrderCommandInput): UpdateOrderCommand {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderError('Update order command is required');
    }
    if (typeof input.orderId !== 'string' || input.orderId.trim().length === 0) {
      throw new InvalidOrderError('orderId is required', {
        field: 'orderId',
      });
    }
    if (!Number.isInteger(input.version) || input.version < 1) {
      throw new InvalidOrderError('version must be a positive integer', {
        field: 'version',
        value: input.version,
      });
    }

    const status =
      input.status === undefined
        ? undefined
        : normalizeOrderStatus(input.status);
    const lines =
      input.lines === undefined
        ? undefined
        : normalizeCommandLines(input.lines);
    const currency =
      input.currency === undefined
        ? undefined
        : normalizeCurrency(input.currency);

    return new UpdateOrderCommand(
      input.orderId.trim(),
      input.version,
      status,
      lines,
      currency,
    );
  }

  get version(): number {
    return this.expectedVersion;
  }

  get hasChanges(): boolean {
    return (
      this.status !== undefined ||
      this.lines !== undefined ||
      this.currency !== undefined
    );
  }

  toChanges(now?: Date): OrderChanges {
    return {
      status: this.status,
      lines:
        this.lines === undefined
          ? undefined
          : this.lines.map((line) => ({
              productId: line.productId,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
            })),
      currency: this.currency,
      now,
    };
  }
}

// === ARCHIVO: api/src/domain/model/order-queries.ts ===
import {
  InvalidCursorError,
  InvalidOrderQueryError,
} from '../../shared/errors/application-errors';
import { Order, OrderPrimitives } from './order';

export interface OrderSearchCriteriaInput {
  customerId: string;
  from?: string;
  to?: string;
}

export interface OrderPageRequestInput {
  limit?: number;
  cursor?: string;
}

export interface OrderPagePrimitives {
  items: OrderPrimitives[];
  nextCursor?: string;
  hasMore: boolean;
}

export const DEFAULT_ORDER_PAGE_LIMIT = 20;
export const MAX_ORDER_PAGE_LIMIT = 100;
const MAX_CURSOR_LENGTH = 4096;

function normalizeCustomerId(customerId: string): string {
  if (typeof customerId !== 'string' || customerId.trim().length === 0) {
    throw new InvalidOrderQueryError('customerId is required', {
      field: 'customerId',
    });
  }
  return customerId.trim();
}

function normalizeDateBoundary(
  value: string | undefined,
  field: string,
): string | undefined {
  if (value === undefined || value === null || value.trim().length === 0) {
    return undefined;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new InvalidOrderQueryError(field + ' must be an ISO 8601 date', {
      field,
      value,
    });
  }
  return parsed.toISOString();
}

function normalizeCursorToken(
  cursor: string | undefined,
): string | undefined {
  if (cursor === undefined || cursor === null) {
    return undefined;
  }
  const normalized = String(cursor).trim();
  if (normalized.length === 0) {
    return undefined;
  }
  if (normalized.length > MAX_CURSOR_LENGTH) {
    throw new InvalidCursorError('The pagination cursor is too long', {
      maxLength: MAX_CURSOR_LENGTH,
    });
  }
  return normalized;
}

/**
 * Criterios de búsqueda por cliente y rango de fechas. Las fechas se
 * normalizan a ISO 8601 UTC para que el adaptador compare claves ordenables.
 */
export class OrderSearchCriteria {
  private constructor(
    public readonly customerId: string,
    public readonly from: string | undefined,
    public readonly to: string | undefined,
  ) {}

  static create(input: OrderSearchCriteriaInput): OrderSearchCriteria {
    if (input === null || typeof input !== 'object') {
      throw new InvalidOrderQueryError('Search criteria are required');
    }
    const from = normalizeDateBoundary(input.from, 'from');
    const to = normalizeDateBoundary(input.to, 'to');
    if (
      from !== undefined &&
      to !== undefined &&
      new Date(from).getTime() > new Date(to).getTime()
    ) {
      throw new InvalidOrderQueryError(
        'from must be earlier than or equal to to',
        { from, to },
      );
    }
    return new OrderSearchCriteria(
      normalizeCustomerId(input.customerId),
      from,
      to,
    );
  }

  get hasDateRange(): boolean {
    return this.from !== undefined || this.to !== undefined;
  }

  get fromDate(): Date | undefined {
    return this.from === undefined ? undefined : new Date(this.from);
  }

  get toDate(): Date | undefined {
    return this.to === undefined ? undefined : new Date(this.to);
  }

  toPrimitives(): OrderSearchCriteriaInput {
    return {
      customerId: this.customerId,
      from: this.from,
      to: this.to,
    };
  }
}

/**
 * Solicitud de página. El cursor es opaco para el dominio: su contenido solo
 * lo interpreta el adaptador que lo emitió.
 */
export class OrderPageRequest {
  private constructor(
    public readonly limit: number,
    public readonly cursor: string | undefined,
  ) {}

  static create(input: OrderPageRequestInput = {}): OrderPageRequest {
    let limit = DEFAULT_ORDER_PAGE_LIMIT;
    if (input.limit !== undefined && input.limit !== null) {
      if (!Number.isInteger(input.limit)) {
        throw new InvalidOrderQueryError('limit must be an integer', {
          field: 'limit',
          value: input.limit,
        });
      }
      if (input.limit < 1) {
        throw new InvalidOrderQueryError('limit must be greater than zero', {
          field: 'limit',
          value: input.limit,
        });
      }
      limit = Math.min(input.limit, MAX_ORDER_PAGE_LIMIT);
    }
    return new OrderPageRequest(limit, normalizeCursorToken(input.cursor));
  }

  get hasCursor(): boolean {
    return this.cursor !== undefined;
  }
}

/** Resultado paginado de órdenes, sin detalles de LastEvaluatedKey. */
export class OrderPage {
  private constructor(
    public readonly items: Order[],
    public readonly nextCursor: string | undefined,
    public readonly hasMore: boolean,
  ) {}

  static create(items: Order[], nextCursor?: string): OrderPage {
    if (!Array.isArray(items)) {
      throw new InvalidOrderQueryError('Page items must be an array');
    }
    const normalizedCursor = normalizeCursorToken(nextCursor);
    return new OrderPage(
      [...items],
      normalizedCursor,
      normalizedCursor !== undefined,
    );
  }

  static empty(): OrderPage {
    return new OrderPage([], undefined, false);
  }

  get size(): number {
    return this.items.length;
  }

  get isEmpty(): boolean {
    return this.items.length === 0;
  }

  toPrimitives(): OrderPagePrimitives {
    const page: OrderPagePrimitives = {
      items: this.items.map((item) => item.toPrimitives()),
      hasMore: this.hasMore,
    };
    if (this.nextCursor !== undefined) {
      page.nextCursor = this.nextCursor;
    }
    return page;
  }
}

/**
 * Codifica un cursor opaco y seguro para URL. El adaptador decide qué
 * estructura colocar dentro; el dominio solo garantiza el transporte.
 */
export function encodeOrderCursor(
  payload: Record<string, unknown>,
): string {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new InvalidCursorError('Cursor payload must be an object');
  }
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

export function decodeOrderCursor(
  cursor: string,
): Record<string, unknown> {
  if (typeof cursor !== 'string' || cursor.trim().length === 0) {
    throw new InvalidCursorError();
  }
  const normalized = cursor.trim();
  if (normalized.length > MAX_CURSOR_LENGTH) {
    throw new InvalidCursorError('The pagination cursor is too long');
  }

  const isBase64Url = /^[A-Za-z0-9_-]+$/.test(normalized);
  const isBase64 = /^[A-Za-z0-9+/]+={0,2}$/.test(normalized);
  if (!isBase64Url && !isBase64) {
    throw new InvalidCursorError();
  }

  try {
    const decoded = Buffer.from(normalized, 'base64url').toString('utf8');
    const payload: unknown = JSON.parse(decoded);
    if (
      payload === null ||
      typeof payload !== 'object' ||
      Array.isArray(payload)
    ) {
      throw new InvalidCursorError();
    }
    return payload as Record<string, unknown>;
  } catch (error) {
    if (error instanceof InvalidCursorError) {
      throw error;
    }
    throw new InvalidCursorError('The pagination cursor cannot be decoded', {
      cause: error instanceof Error ? error.message : 'unknown',
    });
  }
}

// === ARCHIVO: api/src/domain/port/order-creator.repository.ts ===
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

// === ARCHIVO: api/src/domain/port/order-reader.repository.ts ===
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

// === ARCHIVO: api/src/application/orders/create-order.service.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';
import {
  CreateOrderInput,
  Order,
  OrderLineProps,
} from '../../domain/model/order';
import { IdGenerator } from '../../domain/port/id-generator';
import { OrderCreatorRepository } from '../../domain/port/order-creator.repository';
import {
  ApplicationError,
  InvalidOrderError,
} from '../../shared/errors/application-errors';

const MAX_ORDER_ID_LENGTH = 160;
const MAX_CUSTOMER_ID_LENGTH = 120;
const MAX_PRODUCT_ID_LENGTH = 120;
const MAX_ORDER_LINES = 100;
const MAX_QUANTITY = 1_000_000;
const MAX_UNIT_PRICE = 1_000_000_000;
const CURRENCY_PATTERN = /^[A-Z]{3}$/;
const INITIAL_STATUS = 'pending';
const ID_GENERATOR_METHODS = [
  'generate',
  'generateId',
  'next',
  'nextId',
  'newId',
  'uuid',
] as const;

export type CreateOrderUseCaseInput = Omit<
  CreateOrderInput,
  'orderId' | 'status'
> & {
  orderId?: string;
  totalAmount?: number;
};

interface NormalizedOrderCommand {
  customerId: string;
  lines: OrderLineProps[];
  currency: string;
}

@Injectable()
export class CreateOrderService {
  constructor(
    @Inject(OrderCreatorRepository as unknown as string)
    private readonly orderCreator: OrderCreatorRepository,
    @Inject(IdGenerator as unknown as string)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: CreateOrderUseCaseInput): Promise<Order> {
    throw new Error('TODO(reto): execute');
  }

  private normalize(input: CreateOrderUseCaseInput): NormalizedOrderCommand {
    throw new Error('TODO(reto): normalize');
  }

  private normalizeCustomerId(value: unknown): string {
    throw new Error('TODO(reto): normalizeCustomerId');
  }

  private normalizeLines(value: unknown): OrderLineProps[] {
    throw new Error('TODO(reto): normalizeLines');
  }

  private normalizeLine(line: unknown, index: number): OrderLineProps {
    throw new Error('TODO(reto): normalizeLine');
  }

  private normalizeCurrency(value: unknown): string {
    throw new Error('TODO(reto): normalizeCurrency');
  }

  private calculateTotal(lines: OrderLineProps[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private assertDeclaredTotal(
    declaredTotal: number | undefined,
    calculatedTotal: number,
  ): void {
    throw new Error('TODO(reto): assertDeclaredTotal');
  }

  private resolveOrderId(providedOrderId: string | undefined): string {
    throw new Error('TODO(reto): resolveOrderId');
  }

  private generateId(): string {
    throw new Error('TODO(reto): generateId');
  }

  private readGeneratedId(value: unknown): string {
    throw new Error('TODO(reto): readGeneratedId');
  }

  private buildOrder(
    orderId: string,
    command: NormalizedOrderCommand,
    now: Date | undefined,
  ): Order {
    throw new Error('TODO(reto): buildOrder');
  }

  private roundMoney(value: number): number {
    throw new Error('TODO(reto): roundMoney');
  }
}

// === ARCHIVO: api/src/infrastructure/persistence/dynamodb/dynamo-order.repository.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import {
  Order,
  OrderLineProps,
  OrderPrimitives,
} from '../../../domain/model/order';
import { OrderCreatorRepository } from '../../../domain/port/order-creator.repository';
import { DYNAMODB_DOCUMENT_CLIENT } from '../../config/dynamodb.provider';
import {
  OrderAlreadyExistsError,
  PersistenceError,
} from '../../../shared/errors/application-errors';

const DEFAULT_TABLE_NAME = 'orders';
const UNIQUENESS_CONDITION = 'attribute_not_exists(orderId)';

interface OrderItem {
  orderId: string;
  customerId: string;
  lines: OrderLineProps[];
  totalAmount: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class DynamoOrderRepository implements OrderCreatorRepository {
  private readonly tableName: string;

  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() tableName?: string,
  ) {
    this.tableName =
      typeof tableName === 'string' && tableName.trim().length > 0
        ? tableName.trim()
        : resolveTableName();
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  async save(order: Order): Promise<void> {
    throw new Error('TODO(reto): save');
  }

  private toItem(order: Order): OrderItem {
    throw new Error('TODO(reto): toItem');
  }
}

function resolveTableName(): string {
  const candidates = [
    process.env.ORDERS_TABLE_NAME,
    process.env.ORDERS_TABLE,
    process.env.DYNAMODB_TABLE_NAME,
    process.env.TABLE_NAME,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }
  return DEFAULT_TABLE_NAME;
}

function readOrderPrimitives(order: Order): OrderPrimitives {
  const source = order as unknown as {
    toPrimitives?: () => OrderPrimitives;
  } & Partial<OrderPrimitives>;

  if (typeof source.toPrimitives === 'function') {
    return source.toPrimitives();
  }

  return {
    orderId: requireString(source.orderId, 'orderId'),
    customerId: requireString(source.customerId, 'customerId'),
    lines: Array.isArray(source.lines) ? source.lines : [],
    totalAmount: requireNumber(source.totalAmount, 'totalAmount'),
    currency: requireString(source.currency, 'currency'),
    status: requireString(source.status, 'status'),
    version: requireNumber(source.version, 'version'),
    createdAt: toIsoString(source.createdAt),
    updatedAt: toIsoString(source.updatedAt),
  };
}

function toOrderLine(line: unknown): OrderLineProps {
  if (line === null || typeof line !== 'object') {
    throw new PersistenceError(
      'mapOrderLine',
      new Error('The order line is not an object'),
    );
  }

  const candidate = line as {
    toPrimitives?: () => OrderLineProps;
    productId?: unknown;
    quantity?: unknown;
    unitPrice?: unknown;
  };

  if (typeof candidate.toPrimitives === 'function') {
    return candidate.toPrimitives();
  }

  return {
    productId: requireString(candidate.productId, 'productId'),
    quantity: requireNumber(candidate.quantity, 'quantity'),
    unitPrice: requireNumber(candidate.unitPrice, 'unitPrice'),
  };
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new PersistenceError(
      'mapOrderItem',
      new Error(`The ${field} is not a valid string`),
    );
  }
  return value;
}

function requireNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new PersistenceError(
      'mapOrderItem',
      new Error(`The ${field} is not a valid number`),
    );
  }
  return value;
}

function toIsoString(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value).toISOString();
  }
  return new Date(0).toISOString();
}

function isConditionalCheckFailed(error: unknown): boolean {
  if (error instanceof ConditionalCheckFailedException) {
    return true;
  }

  if (error !== null && typeof error === 'object') {
    const candidate = error as {
      name?: unknown;
      code?: unknown;
      Code?: unknown;
    };
    return (
      candidate.name === 'ConditionalCheckFailedException' ||
      candidate.code === 'ConditionalCheckFailedException' ||
      candidate.Code === 'ConditionalCheckFailedException'
    );
  }

  return false;
}

// === ARCHIVO: api/src/application/orders/order-read.service.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';
import { Order } from '../../domain/model/order';
import { OrderReaderRepository } from '../../domain/port/order-reader.repository';
import {
  ApplicationError,
  InvalidOrderError,
  OrderNotFoundError,
  PersistenceError,
} from '../../shared/errors/application-errors';

const MAX_ORDER_ID_LENGTH = 160;

@Injectable()
export class OrderReadService {
  constructor(
    @Inject(OrderReaderRepository as unknown as string)
    private readonly orderReader: OrderReaderRepository,
  ) {}

  async getById(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): getById');
  }

  private normalizeOrderId(orderId: string): string {
    throw new Error('TODO(reto): normalizeOrderId');
  }
}

// === ARCHIVO: api/src/infrastructure/persistence/dynamodb/dynamo-order.reader.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb';
import {
  Order,
  OrderLineProps,
  RehydrateOrderInput,
} from '../../../domain/model/order';
import { OrderReaderRepository } from '../../../domain/port/order-reader.repository';
import { PersistenceError } from '../../../shared/errors/application-errors';
import { DYNAMODB_DOCUMENT_CLIENT } from '../../config/dynamodb.provider';

const DEFAULT_TABLE_NAME = 'orders';

@Injectable()
export class DynamoOrderReader implements OrderReaderRepository {
  private readonly tableName: string;

  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() tableName?: string,
  ) {
    this.tableName = resolveTableName(tableName);
  }

  async getById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): getById');
  }

  async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }
}

function resolveTableName(explicitTableName?: string): string {
  const candidates = [
    explicitTableName,
    process.env.ORDERS_TABLE_NAME,
    process.env.DYNAMODB_TABLE_NAME,
    process.env.TABLE_NAME,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }

  return DEFAULT_TABLE_NAME;
}

function normalizeOrderId(orderId: string): string {
  if (typeof orderId !== 'string' || orderId.trim().length === 0) {
    throw new PersistenceError(
      'GetItem',
      new Error('The orderId used to read an order must be a non-empty string'),
    );
  }
  return orderId.trim();
}

function mapItemToOrder(
  item: Record<string, unknown>,
  fallbackOrderId: string,
): Order {
  const input: RehydrateOrderInput = {
    orderId: readOptionalString(item.orderId) ?? fallbackOrderId,
    customerId: readRequiredString(item.customerId, 'customerId'),
    lines: readLines(item.lines),
    currency: readRequiredString(item.currency, 'currency'),
    status: readRequiredString(item.status, 'status'),
    version: readVersion(item.version),
    createdAt: readDate(item.createdAt, 'createdAt'),
    updatedAt: readDate(item.updatedAt, 'updatedAt'),
  };

  return Order.rehydrate(input);
}

function readLines(value: unknown): OrderLineProps[] {
  if (!Array.isArray(value)) {
    throw new Error('Invalid DynamoDB item: lines must be a list');
  }

  return value.map((entry, index) => {
    if (entry === null || typeof entry !== 'object') {
      throw new Error(`Invalid DynamoDB item: lines[${index}] must be an object`);
    }

    const line = entry as Record<string, unknown>;
    return {
      productId: readRequiredString(line.productId, `lines[${index}].productId`),
      quantity: readRequiredNumber(line.quantity, `lines[${index}].quantity`),
      unitPrice: readRequiredNumber(line.unitPrice, `lines[${index}].unitPrice`),
    };
  });
}

function readOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readRequiredString(value: unknown, field: string): string {
  const normalized = readOptionalString(value);
  if (normalized === undefined) {
    throw new Error(`Invalid DynamoDB item: ${field} must be a non-empty string`);
  }
  return normalized;
}

function readRequiredNumber(value: unknown, field: string): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) {
    throw new Error(`Invalid DynamoDB item: ${field} must be a finite number`);
  }
  return numeric;
}

function readVersion(value: unknown): number {
  const version = readRequiredNumber(value, 'version');
  if (!Number.isInteger(version) || version < 0) {
    throw new Error('Invalid DynamoDB item: version must be a non-negative integer');
  }
  return version;
}

function readDate(value: unknown, field: string): Date | string {
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value);
  }
  throw new Error(`Invalid DynamoDB item: ${field} must be an ISO date`);
}

// === ARCHIVO: api/src/application/orders/update-order.service.ts ===
import {
  Order,
  OrderChanges,
  OrderLineProps,
  OrderStatus,
} from '../../domain/model/order';
import { OrderReaderRepository } from '../../domain/port/order-reader.repository';
import { OrderUpdateRepository } from '../../domain/port/order-update.repository';
import {
  InvalidOrderError,
  OrderNotFoundError,
} from '../../shared/errors/application-errors';

// Transiciones de estado permitidas. Los estados terminales solo admiten
// permanecer en el mismo estado.
const ALLOWED_TRANSITIONS: Readonly<Record<string, ReadonlySet<string>>> = {
  PENDING: new Set(['PENDING', 'CONFIRMED', 'PROCESSING', 'PAID', 'CANCELLED']),
  CONFIRMED: new Set(['CONFIRMED', 'PROCESSING', 'PAID', 'SHIPPED', 'CANCELLED']),
  PROCESSING: new Set(['PROCESSING', 'PAID', 'SHIPPED', 'COMPLETED', 'CANCELLED']),
  PAID: new Set(['PAID', 'PROCESSING', 'SHIPPED', 'COMPLETED', 'CANCELLED']),
  SHIPPED: new Set(['SHIPPED', 'DELIVERED', 'COMPLETED']),
  DELIVERED: new Set(['DELIVERED', 'COMPLETED']),
  COMPLETED: new Set(['COMPLETED']),
  CANCELLED: new Set(['CANCELLED']),
  CANCELED: new Set(['CANCELED']),
};

const TERMINAL_STATUSES: ReadonlySet<string> = new Set([
  'CANCELLED',
  'CANCELED',
  'COMPLETED',
  'DELIVERED',
  'CLOSED',
  'REFUNDED',
]);

export class InvalidOrderTransitionError extends InvalidOrderError {
  constructor(orderId: string, currentStatus: string, nextStatus: string) {
    super(`Order ${orderId} cannot transition from ${currentStatus} to ${nextStatus}`, {
      orderId,
      currentStatus,
      nextStatus,
    });
  }
}

export class UpdateOrderService {
  private readonly orderReader: OrderReaderRepository;
  private readonly orderUpdater: OrderUpdateRepository;

  constructor(
    first: OrderReaderRepository | OrderUpdateRepository,
    second?: OrderReaderRepository | OrderUpdateRepository,
  ) {
    if (second === undefined) {
      this.orderReader = first as OrderReaderRepository;
      this.orderUpdater = first as OrderUpdateRepository;
      return;
    }

    const firstCanUpdate =
      typeof (first as OrderUpdateRepository).update === 'function';

    if (firstCanUpdate) {
      this.orderUpdater = first as OrderUpdateRepository;
      this.orderReader = second as OrderReaderRepository;
      return;
    }

    this.orderReader = first as OrderReaderRepository;
    this.orderUpdater = second as OrderUpdateRepository;
  }

  // Punto de entrada del caso de uso de actualización: valida, aplica las
  // transiciones permitidas y persiste con control de versión optimista.
  async applyUpdate(
    orderId: string,
    changes: OrderChanges,
    expectedVersion: number,
  ): Promise<Order> {
    const normalizedOrderId = this.normalizeOrderId(orderId);
    const normalizedExpectedVersion = this.normalizeExpectedVersion(expectedVersion);
    const normalizedChanges = this.normalizeChanges(changes);

    const current = await this.findCurrentOrder(normalizedOrderId);
    if (current === null) {
      throw new OrderNotFoundError(normalizedOrderId);
    }

    const currentPrimitives = current.toPrimitives();
    const nextStatus = normalizedChanges.status ?? currentPrimitives.status;

    this.assertTransitionAllowed(
      normalizedOrderId,
      currentPrimitives.status,
      nextStatus,
    );

    const nextOrder = Order.rehydrate({
      orderId: currentPrimitives.orderId,
      customerId: currentPrimitives.customerId,
      lines: normalizedChanges.lines ?? currentPrimitives.lines,
      currency: normalizedChanges.currency ?? currentPrimitives.currency,
      status: nextStatus,
      version: currentPrimitives.version + 1,
      createdAt: currentPrimitives.createdAt,
      updatedAt: normalizedChanges.now ?? new Date(),
    });

    return this.orderUpdater.update(nextOrder, normalizedExpectedVersion);
  }

  private async findCurrentOrder(orderId: string): Promise<Order | null> {
    const reader = this.orderReader as Partial<OrderReaderRepository> | undefined;
    if (reader !== undefined && typeof reader.findById === 'function') {
      return reader.findById(orderId);
    }

    const fallbackReader = this
      .orderUpdater as unknown as Partial<OrderReaderRepository>;
    if (typeof fallbackReader.findById === 'function') {
      return fallbackReader.findById(orderId);
    }

    throw new InvalidOrderError(
      'An order reader is required to validate the current state before updating',
    );
  }

  private normalizeOrderId(orderId: string): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new InvalidOrderError('orderId must be a non-empty string');
    }
    return orderId.trim();
  }

  private normalizeExpectedVersion(expectedVersion: number): number {
    if (
      typeof expectedVersion !== 'number' ||
      !Number.isInteger(expectedVersion) ||
      expectedVersion < 0
    ) {
      throw new InvalidOrderError(
        'expectedVersion must be a non-negative integer',
      );
    }
    return expectedVersion;
  }

  private normalizeChanges(changes: OrderChanges): OrderChanges {
    if (changes === null || typeof changes !== 'object') {
      throw new InvalidOrderError('The requested order changes are required');
    }

    const normalized: OrderChanges = {};

    if (changes.status !== undefined) {
      normalized.status = this.normalizeStatus(changes.status);
    }

    if (changes.lines !== undefined) {
      normalized.lines = this.normalizeLines(changes.lines);
    }

    if (changes.currency !== undefined) {
      normalized.currency = this.normalizeCurrency(changes.currency);
    }

    if (changes.now !== undefined) {
      if (!(changes.now instanceof Date) || Number.isNaN(changes.now.getTime())) {
        throw new InvalidOrderError('changes.now must be a valid Date');
      }
      normalized.now = new Date(changes.now.getTime());
    }

    if (
      normalized.status === undefined &&
      normalized.lines === undefined &&
      normalized.currency === undefined
    ) {
      throw new InvalidOrderError(
        'At least one of status, lines or currency must be provided',
      );
    }

    return normalized;
  }

  private normalizeStatus(status: OrderStatus): OrderStatus {
    if (typeof status !== 'string' || status.trim().length === 0) {
      throw new InvalidOrderError('status must be a non-empty string');
    }
    return status.trim().toUpperCase().replace(/[\s-]+/g, '_');
  }

  private normalizeCurrency(currency: string): string {
    if (typeof currency !== 'string' || currency.trim().length === 0) {
      throw new InvalidOrderError('currency must be a non-empty string');
    }

    const normalized = currency.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(normalized)) {
      throw new InvalidOrderError(
        'currency must be a three-letter ISO 4217 code',
      );
    }
    return normalized;
  }

  private normalizeLines(
    lines: Array<OrderLineProps | { toPrimitives(): OrderLineProps }>,
  ): OrderLineProps[] {
    if (!Array.isArray(lines) || lines.length === 0) {
      throw new InvalidOrderError('lines must contain at least one item');
    }

    return lines.map((line, index) => {
      const candidate =
        line !== null &&
        typeof line === 'object' &&
        typeof (line as { toPrimitives?: unknown }).toPrimitives === 'function'
          ? (line as { toPrimitives(): OrderLineProps }).toPrimitives()
          : (line as OrderLineProps);

      if (candidate === null || typeof candidate !== 'object') {
        throw new InvalidOrderError(`lines[${index}] must be an object`);
      }

      if (
        typeof candidate.productId !== 'string' ||
        candidate.productId.trim().length === 0
      ) {
        throw new InvalidOrderError(
          `lines[${index}].productId must be a non-empty string`,
        );
      }

      if (
        typeof candidate.quantity !== 'number' ||
        !Number.isFinite(candidate.quantity) ||
        candidate.quantity <= 0
      ) {
        throw new InvalidOrderError(
          `lines[${index}].quantity must be a positive number`,
        );
      }

      if (
        typeof candidate.unitPrice !== 'number' ||
        !Number.isFinite(candidate.unitPrice) ||
        candidate.unitPrice < 0
      ) {
        throw new InvalidOrderError(
          `lines[${index}].unitPrice must be a non-negative number`,
        );
      }

      return {
        productId: candidate.productId.trim(),
        quantity: candidate.quantity,
        unitPrice: candidate.unitPrice,
      };
    });
  }

  private assertTransitionAllowed(
    orderId: string,
    currentStatus: OrderStatus,
    nextStatus: OrderStatus,
  ): void {
    const from = this.normalizeStatus(currentStatus);
    const to = this.normalizeStatus(nextStatus);

    if (from === to) {
      return;
    }

    const allowedTargets = ALLOWED_TRANSITIONS[from];
    if (allowedTargets !== undefined) {
      if (!allowedTargets.has(to)) {
        throw new InvalidOrderTransitionError(orderId, from, to);
      }
      return;
    }

    if (TERMINAL_STATUSES.has(from)) {
      throw new InvalidOrderTransitionError(orderId, from, to);
    }
  }
}

// === ARCHIVO: api/src/infrastructure/persistence/dynamodb/dynamo-order.updater.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable, Optional } from '@nestjs/common';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import {
  Order,
  OrderLineProps,
  RehydrateOrderInput,
} from '../../../domain/model/order';
import { OrderUpdateRepository } from '../../../domain/port/order-update.repository';
import {
  OrderVersionConflictError,
  PersistenceError,
} from '../../../shared/errors/application-errors';
import { DYNAMODB_DOCUMENT_CLIENT } from '../../config/dynamodb.provider';

const DEFAULT_TABLE_NAME = 'orders';

@Injectable()
export class DynamoOrderUpdater implements OrderUpdateRepository {
  private readonly tableName: string;

  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() tableName?: string,
  ) {
    this.tableName = resolveTableName(tableName);
  }

  async update(order: Order, expectedVersion: number): Promise<Order> {
    throw new Error('TODO(reto): update');
  }
}

function resolveTableName(explicitTableName?: string): string {
  const candidates = [
    explicitTableName,
    process.env.ORDERS_TABLE_NAME,
    process.env.DYNAMODB_TABLE_NAME,
    process.env.TABLE_NAME,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }

  return DEFAULT_TABLE_NAME;
}

function isConditionalCheckFailed(error: unknown): boolean {
  if (error instanceof ConditionalCheckFailedException) {
    return true;
  }

  if (error === null || typeof error !== 'object') {
    return false;
  }

  const candidate = error as {
    name?: unknown;
    code?: unknown;
    __type?: unknown;
  };

  return (
    candidate.name === 'ConditionalCheckFailedException' ||
    candidate.code === 'ConditionalCheckFailedException' ||
    (typeof candidate.__type === 'string' &&
      candidate.__type.includes('ConditionalCheckFailedException'))
  );
}

function mapItemToOrder(
  item: Record<string, unknown>,
  fallbackOrderId: string,
): Order {
  const input: RehydrateOrderInput = {
    orderId: readOptionalString(item.orderId) ?? fallbackOrderId,
    customerId: readRequiredString(item.customerId, 'customerId'),
    lines: readLines(item.lines),
    currency: readRequiredString(item.currency, 'currency'),
    status: readRequiredString(item.status, 'status'),
    version: readVersion(item.version),
    createdAt: readDate(item.createdAt, 'createdAt'),
    updatedAt: readDate(item.updatedAt, 'updatedAt'),
  };

  return Order.rehydrate(input);
}

function readLines(value: unknown): OrderLineProps[] {
  if (!Array.isArray(value)) {
    throw new Error('Invalid DynamoDB item: lines must be a list');
  }

  return value.map((entry, index) => {
    if (entry === null || typeof entry !== 'object') {
      throw new Error(`Invalid DynamoDB item: lines[${index}] must be an object`);
    }

    const line = entry as Record<string, unknown>;
    return {
      productId: readRequiredString(line.productId, `lines[${index}].productId`),
      quantity: readRequiredNumber(line.quantity, `lines[${index}].quantity`),
      unitPrice: readRequiredNumber(line.unitPrice, `lines[${index}].unitPrice`),
    };
  });
}

function readOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readRequiredString(value: unknown, field: string): string {
  const normalized = readOptionalString(value);
  if (normalized === undefined) {
    throw new Error(`Invalid DynamoDB item: ${field} must be a non-empty string`);
  }
  return normalized;
}

function readRequiredNumber(value: unknown, field: string): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) {
    throw new Error(`Invalid DynamoDB item: ${field} must be a finite number`);
  }
  return numeric;
}

function readVersion(value: unknown): number {
  const version = readRequiredNumber(value, 'version');
  if (!Number.isInteger(version) || version < 0) {
    throw new Error('Invalid DynamoDB item: version must be a non-negative integer');
  }
  return version;
}

function readDate(value: unknown, field: string): Date | string {
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value);
  }
  throw new Error(`Invalid DynamoDB item: ${field} must be an ISO date`);
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { CreateOrderService } from '../application/orders/create-order.service';
import { DynamoOrderRepository } from '../infrastructure/persistence/dynamodb/dynamo-order.repository';
import { Order } from '../domain/model/order';
import { IdGenerator } from '../domain/port/id-generator';
import { OrderCreatorRepository } from '../domain/port/order-creator.repository';
import {
  InvalidOrderError,
  OrderAlreadyExistsError,
  PersistenceError,
} from '../shared/errors/application-errors';

const ValidationError = InvalidOrderError;

function buildOrder(): Order {
  return Order.create({
    orderId: 'order-1',
    customerId: 'customer-1',
    lines: [{ productId: 'product-1', quantity: 2, unitPrice: 10 }],
    currency: 'USD',
    now: new Date('2024-01-01T00:00:00.000Z'),
  });
}

function buildCreateService() {
  const create = jest
    .fn<Promise<void>, [Order]>()
    .mockImplementation(async () => undefined);
  const generate = jest.fn<string, []>().mockReturnValue('order-123');
  const repository: OrderCreatorRepository = { create };
  const idGenerator = { generate } as unknown as IdGenerator;
  const service = new CreateOrderService(repository, idGenerator);

  return { service, create, generate };
}

function buildRepository(send: jest.Mock): DynamoOrderRepository {
  const client = { send } as unknown as DynamoDBDocumentClient;
  return new DynamoOrderRepository(client, 'orders-test');
}

describe('CreateOrderService', () => {
  it('create_valid_order_persists_once', async () => {
    const { service, create, generate } = buildCreateService();

    const order = await service.execute({
      customerId: ' customer-1 ',
      lines: [
        { productId: 'product-1', quantity: 2, unitPrice: 10.5 },
        { productId: 'product-2', quantity: 1, unitPrice: 4.25 },
      ],
      currency: 'usd',
      totalAmount: 25.25,
    });

    expect(order.orderId).toBe('order-123');
    expect(String(order.status).toUpperCase()).toBe('PENDING');
    expect(order.version).toBe(1);
    expect(order.totalAmount).toBe(25.25);
    expect(order.lines).toHaveLength(2);
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(order);
    expect(generate).toHaveBeenCalledTimes(1);
  });

  it('create_rejects_invalid_items_without_write', async () => {
    const { service, create, generate } = buildCreateService();

    await expect(
      service.execute({
        customerId: 'customer-1',
        lines: [],
        currency: 'USD',
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    await expect(
      service.execute({
        customerId: 'customer-1',
        lines: [{ productId: 'product-1', quantity: 0, unitPrice: 10 }],
        currency: 'USD',
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    expect(create).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });

  it('create_rejects_total_mismatch_without_write', async () => {
    const { service, create, generate } = buildCreateService();

    await expect(
      service.execute({
        customerId: 'customer-1',
        lines: [
          { productId: 'product-1', quantity: 2, unitPrice: 10 },
          { productId: 'product-2', quantity: 1, unitPrice: 5 },
        ],
        currency: 'USD',
        totalAmount: 99.99,
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    expect(create).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });
});

describe('DynamoOrderRepository', () => {
  it('save_writes_item_with_uniqueness_condition', async () => {
    const send = jest.fn().mockResolvedValue({});
    const repository = buildRepository(send);
    const order = buildOrder();

    await repository.save(order);

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0] as PutCommand;
    expect(command).toBeInstanceOf(PutCommand);

    const input = command.input;
    expect(input.TableName).toBe('orders-test');
    expect(input.ConditionExpression).toBe('attribute_not_exists(orderId)');

    const item = input.Item as Record<string, unknown>;
    expect(item).toMatchObject({
      orderId: 'order-1',
      customerId: 'customer-1',
      currency: 'USD',
      version: 1,
      totalAmount: 20,
    });

    const lines = item.lines as Array<Record<string, unknown>>;
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({
      productId: 'product-1',
      quantity: 2,
      unitPrice: 10,
    });
  });

  it('save_duplicate_does_not_overwrite', async () => {
    const conditionalError = new ConditionalCheckFailedException({
      message: 'The conditional request failed',
      $metadata: {},
    });
    const send = jest.fn().mockRejectedValue(conditionalError);
    const repository = buildRepository(send);

    await expect(repository.save(buildOrder())).rejects.toBeInstanceOf(
      OrderAlreadyExistsError,
    );
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('save_dynamo_failure_maps_to_persistence_error', async () => {
    const throttling = Object.assign(new Error('Rate exceeded'), {
      name: 'ThrottlingException',
    });
    const send = jest.fn().mockRejectedValue(throttling);
    const repository = buildRepository(send);

    await expect(repository.save(buildOrder())).rejects.toBeInstanceOf(
      PersistenceError,
    );
    expect(send).toHaveBeenCalledTimes(1);
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { OrderReadService } from '../application/orders/order-read.service';
import { UpdateOrderService } from '../application/orders/update-order.service';
import {
  Order,
  RehydrateOrderInput,
} from '../domain/model/order';
import { OrderReaderRepository } from '../domain/port/order-reader.repository';
import { OrderUpdateRepository } from '../domain/port/order-update.repository';
import { DynamoOrderReader } from '../infrastructure/persistence/dynamodb/dynamo-order.reader';
import { DynamoOrderUpdater } from '../infrastructure/persistence/dynamodb/dynamo-order.updater';
import {
  InvalidOrderError,
  OrderNotFoundError,
  OrderVersionConflictError,
  PersistenceError,
} from '../shared/errors/application-errors';

const buildOrder = (overrides: Partial<RehydrateOrderInput> = {}): Order =>
  Order.rehydrate({
    orderId: 'order-1',
    customerId: 'customer-1',
    lines: [{ productId: 'product-1', quantity: 2, unitPrice: 10 }],
    currency: 'USD',
    status: 'PENDING',
    version: 3,
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
    ...overrides,
  });

const buildItem = (order: Order): Record<string, unknown> => {
  const primitives = order.toPrimitives();
  return {
    orderId: primitives.orderId,
    customerId: primitives.customerId,
    lines: primitives.lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    })),
    totalAmount: primitives.totalAmount,
    currency: primitives.currency,
    status: primitives.status,
    version: primitives.version,
    createdAt: primitives.createdAt,
    updatedAt: primitives.updatedAt,
  };
};

const asDocumentClient = (send: jest.Mock): DynamoDBDocumentClient =>
  ({ send } as unknown as DynamoDBDocumentClient);

describe('fase f2 - lectura y actualización de ordenes', () => {
  describe('OrderReadService', () => {
    it('get_existing_order_returns_domain_model', async () => {
      const order = buildOrder();
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => order),
      };
      const service = new OrderReadService(reader);

      const result = await service.getById('order-1');

      expect(result).toBe(order);
      expect(reader.findById).toHaveBeenCalledTimes(1);
      expect(reader.findById).toHaveBeenCalledWith('order-1');
    });

    it('get_missing_order_raises_not_found', async () => {
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => null),
      };
      const service = new OrderReadService(reader);

      await expect(service.getById('missing-order')).rejects.toBeInstanceOf(
        OrderNotFoundError,
      );
    });

    it('get_blank_id_is_rejected', async () => {
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => null),
      };
      const service = new OrderReadService(reader);

      await expect(service.getById('   ')).rejects.toMatchObject({
        httpStatus: 400,
      });
      expect(reader.findById).not.toHaveBeenCalled();
    });
  });

  describe('DynamoOrderReader', () => {
    it('reader_gets_and_maps_order', async () => {
      const order = buildOrder();
      const send = jest.fn(async () => ({ Item: buildItem(order) }));
      const reader = new DynamoOrderReader(asDocumentClient(send), 'orders-test');

      const result = await reader.getById('order-1');

      expect(send).toHaveBeenCalledTimes(1);
      const command = send.mock.calls[0][0] as GetCommand;
      expect(command).toBeInstanceOf(GetCommand);
      expect(command.input).toMatchObject({
        TableName: 'orders-test',
        Key: { orderId: 'order-1' },
      });

      if (result === null) {
        throw new Error('Expected the stored order to be mapped');
      }
      expect(result.toPrimitives()).toMatchObject({
        orderId: 'order-1',
        customerId: 'customer-1',
        currency: 'USD',
        status: 'PENDING',
        version: 3,
      });
      expect(result.toPrimitives().lines).toHaveLength(1);
    });

    it('reader_missing_item_returns_null', async () => {
      const send = jest.fn(async () => ({}));
      const reader = new DynamoOrderReader(asDocumentClient(send), 'orders-test');

      await expect(reader.getById('missing-order')).resolves.toBeNull();
    });

    it('reader_sdk_failure_maps_to_persistence_error', async () => {
      const send = jest.fn(async () => {
        throw new Error('socket timeout');
      });
      const reader = new DynamoOrderReader(asDocumentClient(send), 'orders-test');

      await expect(reader.getById('order-1')).rejects.toBeInstanceOf(
        PersistenceError,
      );
    });
  });

  describe('UpdateOrderService', () => {
    it('update_valid_order_increments_version', async () => {
      const current = buildOrder({ version: 3, status: 'PENDING' });
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => current),
      };
      const update = jest.fn(async (order: Order) => order);
      const updater = { update } as unknown as OrderUpdateRepository;
      const service = new UpdateOrderService(reader, updater);

      const result = await service.execute(
        'order-1',
        {
          lines: [{ productId: 'product-2', quantity: 1, unitPrice: 5.5 }],
          now: new Date('2025-01-02T00:00:00.000Z'),
        },
        3,
      );

      expect(reader.findById).toHaveBeenCalledWith('order-1');
      expect(update).toHaveBeenCalledTimes(1);

      const [sentOrder, sentExpectedVersion] = update.mock.calls[0];
      expect(sentExpectedVersion).toBe(3);
      expect(sentOrder.toPrimitives().version).toBe(4);
      expect(result.toPrimitives().version).toBe(4);
      expect(result.toPrimitives().totalAmount).toBe(5.5);
      expect(result.toPrimitives().updatedAt).toBe(
        '2025-01-02T00:00:00.000Z',
      );
    });

    it('update_invalid_transition_does_not_write', async () => {
      const current = buildOrder({ version: 2, status: 'CANCELLED' });
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => current),
      };
      const update = jest.fn(async (order: Order) => order);
      const updater = { update } as unknown as OrderUpdateRepository;
      const service = new UpdateOrderService(reader, updater);

      await expect(
        service.execute('order-1', { status: 'pending' }, 2),
      ).rejects.toBeInstanceOf(InvalidOrderError);
      expect(update).not.toHaveBeenCalled();
    });

    it('update_missing_order_raises_not_found', async () => {
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => null),
      };
      const update = jest.fn(async (order: Order) => order);
      const updater = { update } as unknown as OrderUpdateRepository;
      const service = new UpdateOrderService(reader, updater);

      await expect(
        service.execute('missing-order', { currency: 'EUR' }, 1),
      ).rejects.toBeInstanceOf(OrderNotFoundError);
      expect(update).not.toHaveBeenCalled();
    });

    it('update_version_conflict_is_reported', async () => {
      const current = buildOrder({ version: 3 });
      const reader: OrderReaderRepository = {
        findById: jest.fn(async () => current),
      };
      const conflict = new OrderVersionConflictError('order-1', 3, 4);
      const update = jest.fn(async () => {
        throw conflict;
      });
      const updater = { update } as unknown as OrderUpdateRepository;
      const service = new UpdateOrderService(reader, updater);

      await expect(
        service.execute('order-1', { currency: 'EUR' }, 3),
      ).rejects.toBeInstanceOf(OrderVersionConflictError);
      expect(update).toHaveBeenCalledTimes(1);
    });
  });

  describe('DynamoOrderUpdater', () => {
    it('updater_writes_with_version_condition', async () => {
      const order = buildOrder({ version: 4 });
      const send = jest.fn(async () => ({ Attributes: buildItem(order) }));
      const updater = new DynamoOrderUpdater(
        asDocumentClient(send),
        'orders-test',
      );

      const result = await updater.update(order, 3);

      expect(send).toHaveBeenCalledTimes(1);
      const command = send.mock.calls[0][0] as UpdateCommand;
      expect(command).toBeInstanceOf(UpdateCommand);
      expect(command.input.TableName).toBe('orders-test');
      expect(command.input.Key).toEqual({ orderId: 'order-1' });
      expect(command.input.ConditionExpression).toContain(
        'version = :expectedVersion',
      );
      expect(command.input.ExpressionAttributeValues).toMatchObject({
        ':expectedVersion': 3,
        ':version': 4,
        ':status': 'PENDING',
        ':currency': 'USD',
      });
      expect(command.input.ReturnValues).toBe('ALL_NEW');
      expect(result.toPrimitives().version).toBe(4);
    });

    it('updater_condition_failure_maps_conflict', async () => {
      const order = buildOrder({ version: 4 });
      const send = jest.fn(async () => {
        throw new ConditionalCheckFailedException({
          message: 'The conditional request failed',
          $metadata: {},
        });
      });
      const updater = new DynamoOrderUpdater(
        asDocumentClient(send),
        'orders-test',
      );

      await expect(updater.update(order, 3)).rejects.toBeInstanceOf(
        OrderVersionConflictError,
      );
    });

    it('updater_sdk_failure_maps_persistence_error', async () => {
      const order = buildOrder({ version: 4 });
      const send = jest.fn(async () => {
        throw new Error('request timed out');
      });
      const updater = new DynamoOrderUpdater(
        asDocumentClient(send),
        'orders-test',
      );

      await expect(updater.update(order, 3)).rejects.toBeInstanceOf(
        PersistenceError,
      );
    });
  });
});

// === ARCHIVO: api/src/domain/port/order-update.repository.ts ===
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

// === ARCHIVO: api/src/domain/port/order-delete.repository.ts ===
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

// === ARCHIVO: api/src/domain/port/order-search.repository.ts ===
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

// === ARCHIVO: api/src/domain/port/id-generator.ts ===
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

// === ARCHIVO: api/src/application/orders/delete-order.service.ts ===
// Caso de uso de eliminación de órdenes. Valida el identificador, delega en el
// puerto de eliminación inyectado y traduce el resultado a un DTO de aplicación.
import { Inject, Injectable } from '@nestjs/common';

import { OrderDeleteRepository } from '../../domain/port/order-delete.repository';
import {
  PersistenceError,
  ValidationError,
} from '../../shared/errors/application-errors';

export interface DeleteOrderResult {
  orderId: string;
  deleted: boolean;
}

export type DeleteOrderUseCaseResult = DeleteOrderResult;
export type DeleteOrderServiceResult = DeleteOrderResult;
export type DeleteOrderOutput = DeleteOrderResult;

export const ORDER_DELETE_REPOSITORY = 'ORDER_DELETE_REPOSITORY';

const MAX_ORDER_ID_LENGTH = 128;

@Injectable()
export class DeleteOrderService {
  constructor(
    @Inject(ORDER_DELETE_REPOSITORY)
    private readonly orderDeleteRepository: OrderDeleteRepository,
  ) {}

  async delete(orderId: string): Promise<DeleteOrderResult> {
    const normalizedOrderId = this.normalizeOrderId(orderId);
    const deleted = await this.invokeDelete(normalizedOrderId);

    return { orderId: normalizedOrderId, deleted };
  }

  async deleteById(orderId: string): Promise<DeleteOrderResult> {
    return this.delete(orderId);
  }

  async deleteOrder(orderId: string): Promise<DeleteOrderResult> {
    return this.delete(orderId);
  }

  async remove(orderId: string): Promise<DeleteOrderResult> {
    return this.delete(orderId);
  }

  private async invokeDelete(orderId: string): Promise<boolean> {
    try {
      const outcome = await this.orderDeleteRepository.delete(orderId);
      return outcome === true;
    } catch (error) {
      throw new PersistenceError('deleteOrder', error);
    }
  }

  private normalizeOrderId(orderId: string): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new ValidationError('orderId must be a non-empty string', {
        field: 'orderId',
      });
    }

    const normalizedOrderId = orderId.trim();

    if (normalizedOrderId.length > MAX_ORDER_ID_LENGTH) {
      throw new ValidationError(
        `orderId must not exceed ${MAX_ORDER_ID_LENGTH} characters`,
        { field: 'orderId', maxLength: MAX_ORDER_ID_LENGTH },
      );
    }

    return normalizedOrderId;
  }
}

export default DeleteOrderService;

// === ARCHIVO: api/src/infrastructure/persistence/dynamodb/dynamo-order.deleter.ts ===
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { DeleteCommand } from '@aws-sdk/lib-dynamodb';
import type { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { OrderDeleteRepository } from '../../../domain/port/order-delete.repository';
import { DYNAMODB_DOCUMENT_CLIENT } from '../../config/dynamodb.provider';
import {
  InvalidOrderError,
  PersistenceError,
} from '../../../shared/errors/application-errors';

@Injectable()
export class DynamoOrderDeleter implements OrderDeleteRepository {
  private static readonly DEFAULT_TABLE_NAME = 'orders';
  private static readonly MAX_ORDER_ID_LENGTH = 128;

  private readonly logger = new Logger(DynamoOrderDeleter.name);
  private readonly tableName: string;

  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() tableName?: string,
  ) {
    this.tableName = this.resolveTableName(tableName);
  }

  async delete(orderId: string): Promise<boolean> {
    const normalizedOrderId = this.normalizeOrderId(orderId);

    try {
      const result = await this.documentClient.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: { orderId: normalizedOrderId },
          ReturnValues: 'ALL_OLD',
        }),
      );

      return result.Attributes !== undefined;
    } catch (error) {
      const technicalCause =
        error instanceof Error ? error : new Error(String(error));

      this.logger.error(
        `DeleteItem failed for order "${normalizedOrderId}" in table "${this.tableName}"`,
        technicalCause.stack,
      );

      throw new PersistenceError('deleteOrder', error);
    }
  }

  async deleteById(orderId: string): Promise<boolean> {
    return this.delete(orderId);
  }

  private normalizeOrderId(orderId: unknown): string {
    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new InvalidOrderError(
        'The order identifier must be a non-empty string',
        { orderId },
      );
    }

    const normalized = orderId.trim();

    if (normalized.length > DynamoOrderDeleter.MAX_ORDER_ID_LENGTH) {
      throw new InvalidOrderError(
        `The order identifier must not exceed ${DynamoOrderDeleter.MAX_ORDER_ID_LENGTH} characters`,
        { orderId, maxLength: DynamoOrderDeleter.MAX_ORDER_ID_LENGTH },
      );
    }

    return normalized;
  }

  private resolveTableName(explicitTableName?: string): string {
    const candidates: Array<string | undefined> = [
      explicitTableName,
      process.env.ORDERS_TABLE_NAME,
      process.env.DYNAMODB_ORDERS_TABLE_NAME,
      process.env.DYNAMODB_TABLE_NAME,
      process.env.TABLE_NAME,
    ];

    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim().length > 0) {
        return candidate.trim();
      }
    }

    return DynamoOrderDeleter.DEFAULT_TABLE_NAME;
  }
}

// === ARCHIVO: api/src/application/orders/order-search.service.ts ===
import { Injectable } from '@nestjs/common';
import {
  OrderPage,
  OrderPageRequest,
  OrderPageRequestInput,
  OrderSearchCriteria,
  OrderSearchCriteriaInput,
} from '../../domain/model/order-queries';
import { OrderSearchRepository } from '../../domain/port/order-search.repository';
import {
  InvalidCursorError,
  InvalidOrderQueryError,
} from '../../shared/errors/application-errors';

export interface OrderSearchInput {
  customerId: string;
  from?: string;
  to?: string;
  limit?: number;
  cursor?: string;
}

export type OrderSearchUseCaseInput = OrderSearchInput;
export type SearchOrdersInput = OrderSearchInput;

interface NormalizedOrderSearch {
  readonly criteria: OrderSearchCriteria;
  readonly page: OrderPageRequest;
}

// Búsqueda paginada de órdenes por cliente y rango de fechas. Las operaciones
// de consulta delegan en el puerto de búsqueda; la validación vive aquí.
@Injectable()
export class OrderSearchService {
  constructor(
    private readonly orderSearchRepository: OrderSearchRepository,
  ) {}

  async search(input: OrderSearchInput): Promise<OrderPage>;
  async search(
    criteria: OrderSearchCriteriaInput,
    page?: OrderPageRequestInput,
  ): Promise<OrderPage>;
  async search(
    criteria: OrderSearchCriteria,
    page?: OrderPageRequest,
  ): Promise<OrderPage>;
  async search(
    inputOrCriteria:
      | OrderSearchInput
      | OrderSearchCriteriaInput
      | OrderSearchCriteria,
    pageInput?: OrderPageRequestInput | OrderPageRequest,
  ): Promise<OrderPage> {
    return this.runSearch(inputOrCriteria, pageInput);
  }

  async list(input: OrderSearchInput): Promise<OrderPage>;
  async list(
    criteria: OrderSearchCriteriaInput,
    page?: OrderPageRequestInput,
  ): Promise<OrderPage>;
  async list(
    criteria: OrderSearchCriteria,
    page?: OrderPageRequest,
  ): Promise<OrderPage>;
  async list(
    inputOrCriteria:
      | OrderSearchInput
      | OrderSearchCriteriaInput
      | OrderSearchCriteria,
    pageInput?: OrderPageRequestInput | OrderPageRequest,
  ): Promise<OrderPage> {
    return this.runSearch(inputOrCriteria, pageInput);
  }

  async listOrders(input: OrderSearchInput): Promise<OrderPage>;
  async listOrders(
    criteria: OrderSearchCriteriaInput,
    page?: OrderPageRequestInput,
  ): Promise<OrderPage>;
  async listOrders(
    criteria: OrderSearchCriteria,
    page?: OrderPageRequest,
  ): Promise<OrderPage>;
  async listOrders(
    inputOrCriteria:
      | OrderSearchInput
      | OrderSearchCriteriaInput
      | OrderSearchCriteria,
    pageInput?: OrderPageRequestInput | OrderPageRequest,
  ): Promise<OrderPage> {
    return this.runSearch(inputOrCriteria, pageInput);
  }

  private async runSearch(
    inputOrCriteria:
      | OrderSearchInput
      | OrderSearchCriteriaInput
      | OrderSearchCriteria,
    pageInput?: OrderPageRequestInput | OrderPageRequest,
  ): Promise<OrderPage> {
    const normalized = this.normalizeSearch(inputOrCriteria, pageInput);

    return this.orderSearchRepository.search(
      normalized.criteria,
      normalized.page,
    );
  }

  private normalizeSearch(
    inputOrCriteria:
      | OrderSearchInput
      | OrderSearchCriteriaInput
      | OrderSearchCriteria,
    pageInput?: OrderPageRequestInput | OrderPageRequest,
  ): NormalizedOrderSearch {
    try {
      if (inputOrCriteria instanceof OrderSearchCriteria) {
        this.assertDateRange(inputOrCriteria);

        return {
          criteria: inputOrCriteria,
          page: this.normalizePage(pageInput, undefined),
        };
      }

      if (
        inputOrCriteria === null ||
        typeof inputOrCriteria !== 'object' ||
        Array.isArray(inputOrCriteria)
      ) {
        throw new InvalidOrderQueryError(
          'The order search query must be an object',
        );
      }

      const source = inputOrCriteria as OrderSearchInput;
      const criteria = OrderSearchCriteria.create({
        customerId: source.customerId,
        from: source.from,
        to: source.to,
      });

      this.assertDateRange(criteria);

      return {
        criteria,
        page: this.normalizePage(pageInput, source),
      };
    } catch (error) {
      if (
        error instanceof InvalidOrderQueryError ||
        error instanceof InvalidCursorError
      ) {
        throw error;
      }

      const message =
        error instanceof Error && error.message.trim().length > 0
          ? error.message
          : 'The order search query is not valid';

      throw new InvalidOrderQueryError(message);
    }
  }

  private normalizePage(
    pageInput: OrderPageRequestInput | OrderPageRequest | undefined,
    source: OrderSearchInput | undefined,
  ): OrderPageRequest {
    if (pageInput instanceof OrderPageRequest) {
      return pageInput;
    }

    if (pageInput !== undefined && pageInput !== null) {
      return OrderPageRequest.create({
        limit: pageInput.limit,
        cursor: pageInput.cursor,
      });
    }

    return OrderPageRequest.create({
      limit: source?.limit,
      cursor: source?.cursor,
    });
  }

  private assertDateRange(criteria: OrderSearchCriteria): void {
    const from = criteria.fromDate;
    const to = criteria.toDate;

    if (
      from !== undefined &&
      to !== undefined &&
      from.getTime() > to.getTime()
    ) {
      throw new InvalidOrderQueryError(
        'The start date must be earlier than or equal to the end date',
        {
          from: criteria.from,
          to: criteria.to,
        },
      );
    }
  }
}

// === ARCHIVO: api/src/infrastructure/persistence/dynamodb/dynamo-order-search.repository.ts ===
import { Injectable, Optional } from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  QueryCommand,
  QueryCommandInput,
} from '@aws-sdk/lib-dynamodb';
import {
  Order,
  OrderLineProps,
} from '../../../domain/model/order';
import {
  OrderPage,
  OrderPageRequest,
  OrderPageRequestInput,
  OrderSearchCriteria,
  OrderSearchCriteriaInput,
} from '../../../domain/model/order-queries';
import { OrderSearchRepository } from '../../../domain/port/order-search.repository';
import {
  InvalidCursorError,
  PersistenceError,
} from '../../../shared/errors/application-errors';
import { DYNAMODB_DOCUMENT_CLIENT } from '../../config/dynamodb.provider';

const DEFAULT_TABLE_NAME = 'orders';
const DEFAULT_CUSTOMER_INDEX_NAME = 'customerId-createdAt-index';
const MAX_CURSOR_LENGTH = 2048;
const CURSOR_PATTERN = /^[A-Za-z0-9+/_-]+={0,2}$/;
const CURSOR_KEY_ATTRIBUTES = ['orderId', 'customerId', 'createdAt'];

@Injectable()
export class DynamoOrderSearchRepository implements OrderSearchRepository {
  private readonly tableName: string;
  private readonly indexName: string;

  constructor(
    @Inject(DYNAMODB_DOCUMENT_CLIENT)
    private readonly documentClient: DynamoDBDocumentClient,
    @Optional() tableName?: string,
    @Optional() indexName?: string,
  ) {
    this.tableName =
      firstNonBlank(
        tableName,
        process.env.ORDERS_TABLE_NAME,
        process.env.DYNAMODB_TABLE_NAME,
      ) ?? DEFAULT_TABLE_NAME;
    this.indexName =
      firstNonBlank(
        indexName,
        process.env.ORDERS_CUSTOMER_INDEX_NAME,
        process.env.ORDERS_GSI_NAME,
        process.env.DYNAMODB_GSI_NAME,
      ) ?? DEFAULT_CUSTOMER_INDEX_NAME;
  }

  async search(
    criteria: OrderSearchCriteria,
    page: OrderPageRequest,
  ): Promise<OrderPage> {
    const normalizedCriteria = this.normalizeCriteria(criteria);
    const normalizedPage = this.normalizePage(page);
    const exclusiveStartKey =
      normalizedPage.cursor === undefined
        ? undefined
        : this.decodeCursor(normalizedPage.cursor, normalizedCriteria);
    const command = this.buildQuery(
      normalizedCriteria,
      normalizedPage.limit,
      exclusiveStartKey,
    );

    try {
      const response = await this.documentClient.send(
        new QueryCommand(command),
      );
      const items = this.mapItems(response.Items);
      const lastEvaluatedKey = response.LastEvaluatedKey as
        | Record<string, unknown>
        | undefined;

      if (lastEvaluatedKey === undefined) {
        return OrderPage.create(items);
      }

      return OrderPage.create(
        items,
        this.encodeCursor(lastEvaluatedKey),
      );
    } catch (error) {
      if (
        error instanceof InvalidCursorError ||
        error instanceof PersistenceError
      ) {
        throw error;
      }

      throw new PersistenceError('searchOrders', error);
    }
  }

  async searchOrders(
    criteria: OrderSearchCriteria,
    page: OrderPageRequest,
  ): Promise<OrderPage> {
    return this.search(criteria, page);
  }

  private normalizeCriteria(
    criteria: OrderSearchCriteria,
  ): OrderSearchCriteria {
    if (criteria instanceof OrderSearchCriteria) {
      return criteria;
    }

    const source = criteria as unknown as OrderSearchCriteriaInput;
    return OrderSearchCriteria.create({
      customerId: source.customerId,
      from: source.from,
      to: source.to,
    });
  }

  private normalizePage(page: OrderPageRequest): OrderPageRequest {
    if (page instanceof OrderPageRequest) {
      return page;
    }

    const source = (page ?? {}) as OrderPageRequestInput;
    return OrderPageRequest.create({
      limit: source.limit,
      cursor: source.cursor,
    });
  }

  private buildQuery(
    criteria: OrderSearchCriteria,
    limit: number,
    exclusiveStartKey: Record<string, unknown> | undefined,
  ): QueryCommandInput {
    const expressionAttributeNames: Record<string, string> = {
      '#customerId': 'customerId',
    };
    const expressionAttributeValues: Record<string, string> = {
      ':customerId': criteria.customerId,
    };
    let keyConditionExpression = '#customerId = :customerId';

    if (criteria.from !== undefined || criteria.to !== undefined) {
      expressionAttributeNames['#createdAt'] = 'createdAt';
    }

    if (criteria.from !== undefined && criteria.to !== undefined) {
      keyConditionExpression +=
        ' AND #createdAt BETWEEN :fromDate AND :toDate';
      expressionAttributeValues[':fromDate'] = criteria.from;
      expressionAttributeValues[':toDate'] = criteria.to;
    } else if (criteria.from !== undefined) {
      keyConditionExpression += ' AND #createdAt >= :fromDate';
      expressionAttributeValues[':fromDate'] = criteria.from;
    } else if (criteria.to !== undefined) {
      keyConditionExpression += ' AND #createdAt <= :toDate';
      expressionAttributeValues[':toDate'] = criteria.to;
    }

    const input: QueryCommandInput = {
      TableName: this.tableName,
      IndexName: this.indexName,
      KeyConditionExpression: keyConditionExpression,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      Limit: limit,
      ScanIndexForward: false,
      ConsistentRead: false,
    };

    if (exclusiveStartKey !== undefined) {
      input.ExclusiveStartKey = exclusiveStartKey;
    }

    return input;
  }

  private encodeCursor(key: Record<string, unknown>): string {
    const serialized = JSON.stringify(key);
    const cursor = Buffer.from(serialized, 'utf8').toString('base64url');

    if (cursor.length === 0 || cursor.length > MAX_CURSOR_LENGTH) {
      throw new PersistenceError(
        'searchOrders',
        new Error('The generated pagination cursor exceeds the allowed size'),
      );
    }

    return cursor;
  }

  private decodeCursor(
    cursor: string,
    criteria: OrderSearchCriteria,
  ): Record<string, unknown> {
    const normalized = typeof cursor === 'string' ? cursor.trim() : '';

    if (
      normalized.length === 0 ||
      normalized.length > MAX_CURSOR_LENGTH ||
      !CURSOR_PATTERN.test(normalized)
    ) {
      throw new InvalidCursorError();
    }

    let parsed: unknown;

    try {
      const json = Buffer.from(normalized, 'base64').toString('utf8');
      parsed = JSON.parse(json);
    } catch {
      throw new InvalidCursorError();
    }

    const decoded = this.asCursorRecord(parsed);
    let keyCandidate: unknown = decoded;

    if (decoded.v === 1 && 'k' in decoded) {
      if (decoded.c !== criteria.customerId) {
        throw new InvalidCursorError(
          'The pagination cursor belongs to a different customer',
        );
      }

      if (
        (decoded.f ?? null) !== (criteria.from ?? null) ||
        (decoded.t ?? null) !== (criteria.to ?? null)
      ) {
        throw new InvalidCursorError(
          'The pagination cursor belongs to a different date range',
        );
      }

      keyCandidate = decoded.k;
    }

    return this.normalizeCursorKey(
      this.asCursorRecord(keyCandidate),
      criteria,
    );
  }

  private asCursorRecord(value: unknown): Record<string, unknown> {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      throw new InvalidCursorError();
    }

    return value as Record<string, unknown>;
  }

  private normalizeCursorKey(
    key: Record<string, unknown>,
    criteria: OrderSearchCriteria,
  ): Record<string, unknown> {
    const keyNames = Object.keys(key);

    if (
      keyNames.length === 0 ||
      keyNames.some(
        (keyName) => !CURSOR_KEY_ATTRIBUTES.includes(keyName),
      )
    ) {
      throw new InvalidCursorError();
    }

    const orderId = key.orderId;

    if (typeof orderId !== 'string' || orderId.trim().length === 0) {
      throw new InvalidCursorError();
    }

    const normalized: Record<string, string> = {
      orderId: orderId.trim(),
    };

    if (key.customerId !== undefined) {
      if (
        typeof key.customerId !== 'string' ||
        key.customerId !== criteria.customerId
      ) {
        throw new InvalidCursorError(
          'The pagination cursor belongs to a different customer',
        );
      }

      normalized.customerId = key.customerId;
    }

    if (key.createdAt !== undefined) {
      if (
        typeof key.createdAt !== 'string' ||
        key.createdAt.trim().length === 0
      ) {
        throw new InvalidCursorError();
      }

      normalized.createdAt = key.createdAt;
    }

    return normalized;
  }

  private mapItems(items: unknown): Order[] {
    if (items === undefined || items === null) {
      return [];
    }

    if (!Array.isArray(items)) {
      throw new Error('DynamoDB returned an invalid Items collection');
    }

    return items.map((item, index) => this.toOrder(item, index));
  }

  private toOrder(item: unknown, index: number): Order {
    const record = this.asItemRecord(item, `Items[${index}]`);

    return Order.rehydrate({
      orderId: this.readRequiredString(
        record.orderId,
        `Items[${index}].orderId`,
      ),
      customerId: this.readRequiredString(
        record.customerId,
        `Items[${index}].customerId`,
      ),
      lines: this.readLines(record.lines, `Items[${index}].lines`),
      currency: this.readRequiredString(
        record.currency,
        `Items[${index}].currency`,
      ),
      status: this.readRequiredString(
        record.status,
        `Items[${index}].status`,
      ),
      version: this.readVersion(
        record.version,
        `Items[${index}].version`,
      ),
      createdAt: this.readDate(
        record.createdAt,
        `Items[${index}].createdAt`,
      ),
      updatedAt: this.readDate(
        record.updatedAt,
        `Items[${index}].updatedAt`,
      ),
    });
  }

  private asItemRecord(value: unknown, path: string): Record<string, unknown> {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error(`Invalid DynamoDB item at ${path}`);
    }

    return value as Record<string, unknown>;
  }

  private readLines(value: unknown, path: string): OrderLineProps[] {
    if (!Array.isArray(value) || value.length === 0) {
      throw new Error(`Invalid order lines at ${path}`);
    }

    return value.map((entry, index) => {
      const linePath = `${path}[${index}]`;
      const record = this.asItemRecord(entry, linePath);

      return {
        productId: this.readRequiredString(
          record.productId,
          `${linePath}.productId`,
        ),
        quantity: this.readFiniteNumber(
          record.quantity,
          `${linePath}.quantity`,
          true,
        ),
        unitPrice: this.readFiniteNumber(
          record.unitPrice,
          `${linePath}.unitPrice`,
          false,
        ),
      };
    });
  }

  private readRequiredString(value: unknown, path: string): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new Error(`Invalid string value at ${path}`);
    }

    return value.trim();
  }

  private readFiniteNumber(
    value: unknown,
    path: string,
    strictlyPositive: boolean,
  ): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new Error(`Invalid numeric value at ${path}`);
    }

    if (strictlyPositive ? value <= 0 : value < 0) {
      throw new Error(`Out-of-range numeric value at ${path}`);
    }

    return value;
  }

  private readVersion(value: unknown, path: string): number {
    if (
      typeof value !== 'number' ||
      !Number.isInteger(value) ||
      value < 0
    ) {
      throw new Error(`Invalid order version at ${path}`);
    }

    return value;
  }

  private readDate(value: unknown, path: string): string {
    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) {
        throw new Error(`Invalid date value at ${path}`);
      }

      return value.toISOString();
    }

    if (typeof value === 'string' && value.trim().length > 0) {
      const parsed = new Date(value);

      if (Number.isNaN(parsed.getTime())) {
        throw new Error(`Invalid date value at ${path}`);
      }

      return parsed.toISOString();
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      const parsed = new Date(value);

      if (Number.isNaN(parsed.getTime())) {
        throw new Error(`Invalid date value at ${path}`);
      }

      return parsed.toISOString();
    }

    throw new Error(`Invalid date value at ${path}`);
  }
}

function firstNonBlank(
  ...values: Array<string | undefined>
): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  return undefined;
}

// === ARCHIVO: api/src/infrastructure/id/random-id.generator.ts ===
import { randomUUID } from 'crypto';
import { Injectable } from '@nestjs/common';
import { IdGenerator } from '../../domain/port/id-generator';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@Injectable()
export class RandomIdGenerator implements IdGenerator {
  generate(): string {
    return this.createIdentifier();
  }

  generateId(): string {
    return this.generate();
  }

  nextId(): string {
    return this.generate();
  }

  private createIdentifier(): string {
    const identifier = randomUUID();

    if (!UUID_PATTERN.test(identifier)) {
      throw new Error(
        'The generated order identifier does not have a valid UUID format',
      );
    }

    return identifier;
  }
}

// === ARCHIVO: api/src/infrastructure/config/environment.ts ===
import { config as loadDotenv } from 'dotenv';
import { ConfigurationError } from '../../shared/errors/application-errors';

export const DEFAULT_HTTP_PORT = 3000;
export const DEFAULT_AWS_REGION = 'us-east-1';
export const DEFAULT_DYNAMODB_ENDPOINT = 'http://localhost:8000';
export const DEFAULT_ORDERS_TABLE_NAME = 'orders';
export const DEFAULT_CUSTOMER_CREATED_AT_INDEX = 'customerId-createdAt-index';

export interface AwsCredentials {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken?: string;
}

export interface DynamoDbEnvironment {
  region: string;
  endpoint: string;
  tableName: string;
  indexName: string;
  customerCreatedAtIndexName: string;
  credentials?: AwsCredentials;
}

export interface AppEnvironment {
  nodeEnv: string;
  port: number;
  httpPort: number;
  region: string;
  awsRegion: string;
  dynamoDbEndpoint: string;
  ordersTableName: string;
  dynamoDbTableName: string;
  ordersCustomerCreatedAtIndexName: string;
  dynamoDbCustomerCreatedAtIndexName: string;
  awsAccessKeyId?: string;
  awsSecretAccessKey?: string;
  awsSessionToken?: string;
  credentials?: AwsCredentials;
  dynamoDb: DynamoDbEnvironment;
}

export type Environment = AppEnvironment;
export type EnvironmentConfig = AppEnvironment;

let dotenvLoaded = false;
let cachedEnvironment: AppEnvironment | undefined;

function ensureDotenvLoaded(): void {
  if (dotenvLoaded) {
    return;
  }
  loadDotenv();
  dotenvLoaded = true;
}

function firstDefined(source: NodeJS.ProcessEnv, names: string[]): string | undefined {
  for (const name of names) {
    const value = source[name];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function parsePort(rawValue: string | undefined): number {
  if (rawValue === undefined) {
    return DEFAULT_HTTP_PORT;
  }
  const port = Number(rawValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new ConfigurationError('HTTP port must be an integer between 1 and 65535', {
      variable: 'PORT',
      value: rawValue,
    });
  }
  return port;
}

function parseEndpoint(rawValue: string | undefined): string {
  const endpoint = rawValue ?? DEFAULT_DYNAMODB_ENDPOINT;
  try {
    const parsed = new URL(endpoint);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Unsupported protocol');
    }
  } catch {
    throw new ConfigurationError('DynamoDB endpoint must be a valid HTTP or HTTPS URL', {
      variable: 'DYNAMODB_ENDPOINT',
      value: endpoint,
    });
  }
  return endpoint.replace(/\/+$/, '');
}

function parseName(
  rawValue: string | undefined,
  fallback: string,
  variable: string,
): string {
  const value = rawValue ?? fallback;
  if (value.length === 0 || value.length > 255) {
    throw new ConfigurationError(`${variable} must contain between 1 and 255 characters`, {
      variable,
      value,
    });
  }
  return value;
}

function readCredentials(source: NodeJS.ProcessEnv): AwsCredentials | undefined {
  const accessKeyId = firstDefined(source, ['AWS_ACCESS_KEY_ID', 'DYNAMODB_ACCESS_KEY_ID']);
  const secretAccessKey = firstDefined(source, [
    'AWS_SECRET_ACCESS_KEY',
    'DYNAMODB_SECRET_ACCESS_KEY',
  ]);
  const sessionToken = firstDefined(source, ['AWS_SESSION_TOKEN', 'DYNAMODB_SESSION_TOKEN']);

  if (!accessKeyId || !secretAccessKey) {
    return undefined;
  }

  return sessionToken
    ? { accessKeyId, secretAccessKey, sessionToken }
    : { accessKeyId, secretAccessKey };
}

export function loadEnvironment(
  source: NodeJS.ProcessEnv = process.env,
): AppEnvironment {
  ensureDotenvLoaded();

  const nodeEnv = firstDefined(source, ['NODE_ENV']) ?? 'development';
  const port = parsePort(firstDefined(source, ['PORT', 'HTTP_PORT', 'APP_PORT']));
  const region =
    firstDefined(source, ['AWS_REGION', 'AWS_DEFAULT_REGION', 'DYNAMODB_REGION']) ??
    DEFAULT_AWS_REGION;
  const endpoint = parseEndpoint(
    firstDefined(source, [
      'DYNAMODB_ENDPOINT',
      'DYNAMODB_ENDPOINT_URL',
      'AWS_ENDPOINT_URL_DYNAMODB',
    ]),
  );
  const tableName = parseName(
    firstDefined(source, [
      'ORDERS_TABLE_NAME',
      'DYNAMODB_TABLE_NAME',
      'DYNAMODB_ORDERS_TABLE',
      'TABLE_NAME',
    ]),
    DEFAULT_ORDERS_TABLE_NAME,
    'ORDERS_TABLE_NAME',
  );
  const indexName = parseName(
    firstDefined(source, [
      'ORDERS_CUSTOMER_CREATED_AT_INDEX',
      'DYNAMODB_CUSTOMER_CREATED_AT_INDEX',
      'DYNAMODB_INDEX_NAME',
      'ORDER_CUSTOMER_INDEX_NAME',
    ]),
    DEFAULT_CUSTOMER_CREATED_AT_INDEX,
    'ORDERS_CUSTOMER_CREATED_AT_INDEX',
  );
  const credentials = readCredentials(source);

  return {
    nodeEnv,
    port,
    httpPort: port,
    region,
    awsRegion: region,
    dynamoDbEndpoint: endpoint,
    ordersTableName: tableName,
    dynamoDbTableName: tableName,
    ordersCustomerCreatedAtIndexName: indexName,
    dynamoDbCustomerCreatedAtIndexName: indexName,
    awsAccessKeyId: credentials?.accessKeyId,
    awsSecretAccessKey: credentials?.secretAccessKey,
    awsSessionToken: credentials?.sessionToken,
    credentials,
    dynamoDb: {
      region,
      endpoint,
      tableName,
      indexName,
      customerCreatedAtIndexName: indexName,
      credentials,
    },
  };
}

export function getEnvironment(): AppEnvironment {
  if (!cachedEnvironment) {
    cachedEnvironment = loadEnvironment();
  }
  return cachedEnvironment;
}

export function resetEnvironmentCache(): void {
  cachedEnvironment = undefined;
}

export function validateEnvironment(
  source: Record<string, unknown> = process.env,
): AppEnvironment {
  const normalized: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(source)) {
    if (typeof value === 'string') {
      normalized[key] = value;
    }
  }
  return loadEnvironment(normalized);
}

export function configuration(): AppEnvironment {
  return getEnvironment();
}

export const loadEnv = loadEnvironment;
export const getEnv = getEnvironment;
export const getAppEnvironment = getEnvironment;
export const validateEnv = validateEnvironment;
export const resetEnvironment = resetEnvironmentCache;

// === ARCHIVO: api/src/infrastructure/config/dynamodb.provider.ts ===
import { Module, Provider } from '@nestjs/common';
import {
  DynamoDBClient,
  DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import {
  AppEnvironment,
  getEnvironment,
  loadEnvironment,
} from './environment';

export const DYNAMODB_DOCUMENT_CLIENT = 'DYNAMODB_DOCUMENT_CLIENT';
export const DYNAMODB_CLIENT = 'DYNAMODB_CLIENT';
export const DYNAMODB_DOCUMENT_CLIENT_TOKEN = DYNAMODB_DOCUMENT_CLIENT;

const LOCAL_ACCESS_KEY = 'local';
const LOCAL_SECRET_KEY = 'local';

function isLocalEndpoint(endpoint: string): boolean {
  try {
    const hostname = new URL(endpoint).hostname.toLowerCase();
    return (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === 'host.docker.internal' ||
      hostname === 'dynamodb-local'
    );
  } catch {
    return false;
  }
}

function buildClientConfiguration(environment: AppEnvironment): DynamoDBClientConfig {
  const configuration: DynamoDBClientConfig = {
    region: environment.dynamoDb.region,
    endpoint: environment.dynamoDb.endpoint,
    maxAttempts: 1,
  };

  if (environment.dynamoDb.credentials) {
    configuration.credentials = environment.dynamoDb.credentials;
  } else if (isLocalEndpoint(environment.dynamoDb.endpoint)) {
    configuration.credentials = {
      accessKeyId: LOCAL_ACCESS_KEY,
      secretAccessKey: LOCAL_SECRET_KEY,
    };
  }

  return configuration;
}

export function createDynamoDBClient(
  environment: AppEnvironment = getEnvironment(),
): DynamoDBClient {
  return new DynamoDBClient(buildClientConfiguration(environment));
}

export function createDynamoDBDocumentClient(
  environment: AppEnvironment = getEnvironment(),
): DynamoDBDocumentClient {
  return DynamoDBDocumentClient.from(createDynamoDBClient(environment), {
    marshallOptions: {
      removeUndefinedValues: true,
      convertEmptyValues: false,
    },
    unmarshallOptions: {
      wrapNumbers: false,
    },
  });
}

export const dynamoDBDocumentClientProvider: Provider = {
  provide: DYNAMODB_DOCUMENT_CLIENT,
  useFactory: (): DynamoDBDocumentClient =>
    createDynamoDBDocumentClient(loadEnvironment()),
};

export const dynamoDBClientProvider: Provider = {
  provide: DYNAMODB_CLIENT,
  useFactory: (): DynamoDBClient => createDynamoDBClient(loadEnvironment()),
};

export const dynamoDbDocumentClientProvider = dynamoDBDocumentClientProvider;
export const dynamoDbClientProvider = dynamoDBClientProvider;
export const dynamoDBProvider = dynamoDBDocumentClientProvider;
export const dynamoDbProvider = dynamoDBDocumentClientProvider;
export const DynamoDBProvider = dynamoDBDocumentClientProvider;
export const DynamoDbProvider = dynamoDBDocumentClientProvider;
export const DYNAMODB_DOCUMENT_CLIENT_PROVIDER = dynamoDBDocumentClientProvider;
export const DYNAMODB_CLIENT_PROVIDER = dynamoDBClientProvider;
export const dynamoDBProviders: Provider[] = [dynamoDBDocumentClientProvider];
export const dynamoDbProviders = dynamoDBProviders;

@Module({
  providers: [dynamoDBDocumentClientProvider],
  exports: [DYNAMODB_DOCUMENT_CLIENT],
})
export class DynamoDbModule {}

export {
  DynamoDbModule as DynamoDBModule,
  DynamoDbModule as DynamoDbConfigModule,
};

export default dynamoDBDocumentClientProvider;

// === ARCHIVO: api/src/infrastructure/http/dto/order.dto.ts ===
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsISO8601,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

const MAX_CUSTOMER_ID_LENGTH = 100;
const MAX_PRODUCT_ID_LENGTH = 120;
const MAX_ORDER_LINES = 100;
const MAX_ORDER_ID_LENGTH = 80;
const MAX_CURSOR_LENGTH = 4096;
const MAX_QUANTITY = 1_000_000;
const MAX_UNIT_PRICE = 1_000_000_000;

export class OrderLineInputDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_PRODUCT_ID_LENGTH)
  productId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_QUANTITY)
  quantity!: number;

  @Type(() => Number)
  @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_UNIT_PRICE)
  unitPrice!: number;
}

export class CreateOrderRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_CUSTOMER_ID_LENGTH)
  customerId!: string;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(MAX_ORDER_LINES)
  @ValidateNested({ each: true })
  @Type(() => OrderLineInputDto)
  lines!: OrderLineInputDto[];

  @IsString()
  @Matches(/^[A-Za-z]{3}$/)
  currency!: string;

  @IsOptional()
  @IsString()
  @MaxLength(MAX_ORDER_ID_LENGTH)
  @Matches(/^[A-Za-z0-9][A-Za-z0-9_-]*$/)
  orderId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_UNIT_PRICE)
  totalAmount?: number;
}

export class UpdateOrderRequestDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  version!: number;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z][A-Za-z0-9_]{0,39}$/)
  status?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(MAX_ORDER_LINES)
  @ValidateNested({ each: true })
  @Type(() => OrderLineInputDto)
  lines?: OrderLineInputDto[];

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z]{3}$/)
  currency?: string;
}

export class ListOrdersQueryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_CUSTOMER_ID_LENGTH)
  customerId!: string;

  @IsOptional()
  @IsISO8601({ strict: true })
  from?: string;

  @IsOptional()
  @IsISO8601({ strict: true })
  to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsString()
  @MaxLength(MAX_CURSOR_LENGTH)
  @Matches(/^[A-Za-z0-9+/_=-]+$/)
  cursor?: string;
}

export interface OrderLineResponseShape {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderResponseShape {
  orderId: string;
  customerId: string;
  lines: OrderLineResponseShape[];
  totalAmount: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPageResponseShape {
  items: OrderResponseShape[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface DeleteOrderResponseShape {
  orderId: string;
  deleted: boolean;
}

export class OrderLineResponseDto implements OrderLineResponseShape {
  productId!: string;
  quantity!: number;
  unitPrice!: number;

  constructor(partial?: Partial<OrderLineResponseDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  static fromPrimitives(line: OrderLineResponseShape): OrderLineResponseDto {
    return new OrderLineResponseDto({
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    });
  }
}

export class OrderResponseDto implements OrderResponseShape {
  orderId!: string;
  customerId!: string;
  lines!: OrderLineResponseDto[];
  totalAmount!: number;
  currency!: string;
  status!: string;
  version!: number;
  createdAt!: string;
  updatedAt!: string;

  constructor(partial?: Partial<OrderResponseDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  static fromPrimitives(order: OrderResponseShape): OrderResponseDto {
    return new OrderResponseDto({
      orderId: order.orderId,
      customerId: order.customerId,
      lines: order.lines.map((line) => OrderLineResponseDto.fromPrimitives(line)),
      totalAmount: order.totalAmount,
      currency: order.currency,
      status: order.status,
      version: order.version,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    });
  }

  static fromOrder(order: { toPrimitives(): OrderResponseShape }): OrderResponseDto {
    return OrderResponseDto.fromPrimitives(order.toPrimitives());
  }
}

export class OrderPageResponseDto implements OrderPageResponseShape {
  items!: OrderResponseDto[];
  nextCursor?: string;
  hasMore!: boolean;

  constructor(partial?: Partial<OrderPageResponseDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  static fromPrimitives(page: OrderPageResponseShape): OrderPageResponseDto {
    return new OrderPageResponseDto({
      items: page.items.map((order) => OrderResponseDto.fromPrimitives(order)),
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    });
  }
}

export class DeleteOrderResponseDto implements DeleteOrderResponseShape {
  orderId!: string;
  deleted!: boolean;

  constructor(partial?: Partial<DeleteOrderResponseDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  static fromPrimitives(result: DeleteOrderResponseShape): DeleteOrderResponseDto {
    return new DeleteOrderResponseDto({
      orderId: result.orderId,
      deleted: result.deleted,
    });
  }
}

export {
  OrderLineInputDto as OrderLineInput,
  CreateOrderRequestDto as CreateOrderRequest,
  CreateOrderRequestDto as CreateOrderDto,
  UpdateOrderRequestDto as UpdateOrderRequest,
  UpdateOrderRequestDto as UpdateOrderDto,
  ListOrdersQueryDto as ListOrdersQuery,
  ListOrdersQueryDto as ListOrdersDto,
  OrderLineResponseDto as OrderLineResponse,
  OrderResponseDto as OrderResponse,
  OrderPageResponseDto as OrderPageResponse,
  DeleteOrderResponseDto as DeleteOrderResponse,
};

// === ARCHIVO: api/src/infrastructure/http/mappers/order-http.mapper.ts ===
import { Order, OrderLine, OrderStatus } from '../../../domain/model/order';
import {
  CreateOrderCommandInput,
  CreateOrderCommandInput as CreateOrderInput,
  OrderLineInput,
  UpdateOrderCommandInput,
} from '../../../domain/model/order-commands';
import {
  OrderPage,
  OrderPageRequestInput,
  OrderSearchCriteriaInput,
} from '../../../domain/model/order-queries';
import {
  CreateOrderRequestDto,
  DeleteOrderResponseDto,
  ListOrdersQueryDto,
  OrderLineResponseDto,
  OrderPageResponseDto,
  OrderResponseDto,
  UpdateOrderRequestDto,
} from '../dto/order.dto';

/**
 * Centraliza la conversión entre el contrato HTTP y el modelo de dominio.
 * Los controladores delegan aquí el mapeo para no acoplar DTOs con entidades.
 */
export class OrderHttpMapper {
  static toCreateOrderCommandInput(dto: CreateOrderRequestDto): CreateOrderCommandInput {
    return {
      customerId: OrderHttpMapper.normalizeRequiredText(dto.customerId),
      lines: OrderHttpMapper.toOrderLineInputs(dto.lines),
      currency: OrderHttpMapper.normalizeCurrency(dto.currency),
    };
  }

  static toCreateOrderInput(dto: CreateOrderRequestDto, orderId: string): CreateOrderInput {
    return {
      customerId: OrderHttpMapper.normalizeRequiredText(dto.customerId),
      lines: OrderHttpMapper.toOrderLineInputs(dto.lines),
      currency: OrderHttpMapper.normalizeCurrency(dto.currency),
    };
  }

  static toUpdateOrderCommandInput(
    orderId: string,
    dto: UpdateOrderRequestDto,
  ): UpdateOrderCommandInput {
    return {
      orderId: OrderHttpMapper.normalizeRequiredText(orderId),
      version: dto.version,
      status: OrderHttpMapper.normalizeOptionalStatus(dto.status),
      lines: dto.lines === undefined ? undefined : OrderHttpMapper.toOrderLineInputs(dto.lines),
      currency:
        dto.currency === undefined ? undefined : OrderHttpMapper.normalizeCurrency(dto.currency),
    };
  }

  static toOrderChanges(dto: UpdateOrderRequestDto): {
    status?: OrderStatus;
    lines?: OrderLineInput[];
    currency?: string;
    now?: Date;
  } {
    return {
      status: OrderHttpMapper.normalizeOptionalStatus(dto.status),
      lines: dto.lines === undefined ? undefined : OrderHttpMapper.toOrderLineInputs(dto.lines),
      currency:
        dto.currency === undefined ? undefined : OrderHttpMapper.normalizeCurrency(dto.currency),
      now: new Date(),
    };
  }

  static toSearchCriteriaInput(query: ListOrdersQueryDto): OrderSearchCriteriaInput {
    return {
      customerId: OrderHttpMapper.normalizeRequiredText(query.customerId),
      from: OrderHttpMapper.normalizeOptionalText(query.from),
      to: OrderHttpMapper.normalizeOptionalText(query.to),
    };
  }

  static toPageRequestInput(query: ListOrdersQueryDto): OrderPageRequestInput {
    return {
      limit: query.limit,
      cursor: OrderHttpMapper.normalizeOptionalText(query.cursor),
    };
  }

  static toOrderResponse(order: Order): OrderResponseDto {
    const primitives = order.toPrimitives();

    return {
      orderId: primitives.orderId,
      customerId: primitives.customerId,
      lines: primitives.lines.map((line) => OrderHttpMapper.toOrderLineResponse(line)),
      totalAmount: primitives.totalAmount,
      currency: primitives.currency,
      status: primitives.status,
      version: primitives.version,
      createdAt: primitives.createdAt,
      updatedAt: primitives.updatedAt,
    };
  }

  static toOrderPageResponse(page: OrderPage): OrderPageResponseDto {
    return {
      items: page.items.map((order) => OrderHttpMapper.toOrderResponse(order)),
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    };
  }

  static toDeleteOrderResponse(orderId: string, deleted: boolean): DeleteOrderResponseDto {
    return { orderId, deleted };
  }

  static toOrderLineResponse(line: OrderLineInput): OrderLineResponseDto {
    return {
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    };
  }

  private static toOrderLineInputs(lines: OrderLineInput[]): OrderLineInput[] {
    if (!Array.isArray(lines)) {
      return [];
    }

    return lines.map((line, index) => ({
      productId: OrderHttpMapper.normalizeLineProductId(line, index),
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    }));
  }

  private static normalizeLineProductId(line: OrderLineInput, index: number): string {
    if (line === null || typeof line !== 'object') {
      throw new TypeError(`Order line at index ${index} must be an object`);
    }

    return OrderHttpMapper.normalizeRequiredText(line.productId);
  }

  private static normalizeOptionalStatus(status: string | undefined): OrderStatus | undefined {
    if (status === undefined || status === null) {
      return undefined;
    }

    const normalized = status.trim().toUpperCase();
    return normalized.length === 0 ? undefined : normalized;
  }

  private static normalizeCurrency(currency: string): string {
    return OrderHttpMapper.normalizeRequiredText(currency).toUpperCase();
  }

  private static normalizeRequiredText(value: string): string {
    return typeof value === 'string' ? value.trim() : value;
  }

  private static normalizeOptionalText(value: string | undefined): string | undefined {
    if (value === undefined || value === null) {
      return undefined;
    }

    const normalized = value.trim();
    return normalized.length === 0 ? undefined : normalized;
  }
}

// === ARCHIVO: api/src/infrastructure/http/controllers/create-order.controller.ts ===
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { CreateOrderService } from '../../../application/orders/create-order.service';
import { CreateOrderRequestDto, OrderResponseDto } from '../dto/order.dto';
import { OrderHttpMapper } from '../mappers/order-http.mapper';

@Controller('orders')
export class CreateOrderController {
  constructor(private readonly createOrderService: CreateOrderService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() body: CreateOrderRequestDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<OrderResponseDto> {
    const command = OrderHttpMapper.toCreateOrderCommandInput(body);
    const order = await this.createOrderService.execute(command);
    const orderResponse = OrderHttpMapper.toOrderResponse(order);

    response.setHeader('Location', `/orders/${orderResponse.orderId}`);

    return orderResponse;
  }
}

// === ARCHIVO: api/src/infrastructure/http/controllers/get-order.controller.ts ===
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { OrderReadService } from '../../../application/orders/order-read.service';
import { OrderResponseDto } from '../dto/order.dto';
import { OrderHttpMapper } from '../mappers/order-http.mapper';

// Adaptador HTTP de lectura de una orden. La consulta la resuelve el caso de
// uso de lectura; este controlador solo traduce la petición y la respuesta.
@Controller('orders')
export class GetOrderController {
  constructor(private readonly orderReadService: OrderReadService) {}

  @Get(':orderId')
  @HttpCode(HttpStatus.OK)
  async findOrder(@Param('orderId') orderId: string): Promise<OrderResponseDto> {
    const order = await this.orderReadService.getById(orderId);

    return OrderHttpMapper.toOrderResponse(order);
  }
}

// === ARCHIVO: api/src/infrastructure/http/controllers/update-order.controller.ts ===
import {
  Body,
  Conflict

// === ARCHIVO: api/src/infrastructure/http/controllers/delete-order.controller.ts ===
import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Optional,
  Param,
} from '@nestjs/common';
import { DeleteOrderService } from '../../../application/orders/delete-order.service';
import { OrderNotFoundError } from '../../../shared/errors/application-errors';
import { DeleteOrderResponseDto } from '../dto/order.dto';
import { OrderHttpMapper } from '../mappers/order-http.mapper';

type Operation = (...args: unknown[]) => unknown;

interface DeleteResultShape {
  deleted?: unknown;
  success?: unknown;
}

interface DeleteResponseMapper {
  toDeleteOrderResponse?(
    orderId: string,
    deleted: boolean,
  ): DeleteOrderResponseDto;
  toDeleteResponse?(
    orderId: string,
    deleted: boolean,
  ): DeleteOrderResponseDto;
}

@Controller('orders')
export class DeleteOrderController {
  constructor(
    private readonly deleteOrderService: DeleteOrderService,
    @Optional() private readonly orderHttpMapper?: OrderHttpMapper,
  ) {}

  @Delete(':orderId')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Param('orderId') orderId: string,
  ): Promise<DeleteOrderResponseDto> {
    try {
      const result = await this.executeDeletion(orderId);
      return this.mapDeleteResponse(orderId, this.resolveDeleted(result));
    } catch (error) {
      if (error instanceof OrderNotFoundError) {
        return this.mapDeleteResponse(orderId, false);
      }

      throw error;
    }
  }

  private async executeDeletion(orderId: string): Promise<unknown> {
    const operation = resolveOperation(this.deleteOrderService, [
      'execute',
      'delete',
      'deleteOrder',
      'remove',
    ]);

    if (!operation) {
      throw new Error('DeleteOrderService does not expose a delete operation');
    }

    return operation.call(this.deleteOrderService, orderId);
  }

  private resolveDeleted(result: unknown): boolean {
    if (typeof result === 'boolean') {
      return result;
    }

    if (result === undefined || result === null) {
      return true;
    }

    if (typeof result === 'object') {
      const candidate = result as DeleteResultShape;

      if (typeof candidate.deleted === 'boolean') {
        return candidate.deleted;
      }

      if (typeof candidate.success === 'boolean') {
        return candidate.success;
      }

      return true;
    }

    return Boolean(result);
  }

  private mapDeleteResponse(
    orderId: string,
    deleted: boolean,
  ): DeleteOrderResponseDto {
    const mapper = this.resolveMapper();

    if (mapper) {
      const operation =
        mapper.toDeleteOrderResponse ?? mapper.toDeleteResponse;

      if (typeof operation === 'function') {
        try {
          const response = operation.call(mapper, orderId, deleted);

          if (isDeleteResponse(response)) {
            return response;
          }
        } catch {
          // Se intenta la forma de resultado antes de usar el mapeo local.
        }

        try {
          const resultMapper = operation as unknown as (result: {
            orderId: string;
            deleted: boolean;
          }) => DeleteOrderResponseDto;
          const response = resultMapper.call(mapper, { orderId, deleted });

          if (isDeleteResponse(response)) {
            return response;
          }
        } catch {
          // El mapeo local conserva el contrato HTTP si el mapper no está disponible.
        }
      }
    }

    return { orderId, deleted } as DeleteOrderResponseDto;
  }

  private resolveMapper(): DeleteResponseMapper | undefined {
    const instance = this.orderHttpMapper as unknown as
      | DeleteResponseMapper
      | undefined;

    if (hasDeleteResponseMapper(instance)) {
      return instance;
    }

    const exported = OrderHttpMapper as unknown as DeleteResponseMapper;
    return hasDeleteResponseMapper(exported) ? exported : undefined;
  }
}

function resolveOperation(
  target: object,
  names: string[],
): Operation | undefined {
  const record = target as Record<string, unknown>;

  for (const name of names) {
    const candidate = record[name];

    if (typeof candidate === 'function') {
      return candidate as Operation;
    }
  }

  return undefined;
}

function hasDeleteResponseMapper(
  mapper: DeleteResponseMapper | undefined,
): boolean {
  return (
    mapper !== undefined &&
    mapper !== null &&
    (typeof mapper.toDeleteOrderResponse === 'function' ||
      typeof mapper.toDeleteResponse === 'function')
  );
}

function isDeleteResponse(value: unknown): value is DeleteOrderResponseDto {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.orderId === 'string' &&
    typeof candidate.deleted === 'boolean'
  );
}

// === ARCHIVO: api/src/infrastructure/http/controllers/search-orders.controller.ts ===
import { Controller, Get, Optional, Query } from '@nestjs/common';
import { OrderSearchService } from '../../../application/orders/order-search.service';
import { Order, OrderPrimitives } from '../../../domain/model/order';
import {
  OrderPagePrimitives,
  OrderPageRequest,
  OrderSearchCriteria,
} from '../../../domain/model/order-queries';
import {
  ListOrdersQueryDto,
  OrderPageResponseDto,
  OrderResponseDto,
} from '../dto/order.dto';
import { OrderHttpMapper } from '../mappers/order-http.mapper';

type Operation = (...args: unknown[]) => unknown;

interface NormalizedSearchQuery {
  customerId: string;
  from?: string;
  to?: string;
  limit?: number;
  cursor?: string;
}

interface PageSnapshot {
  items: unknown[];
  nextCursor?: string;
  hasMore: boolean;
}

interface OrderPageResponseMapper {
  toOrderPageResponse?(page: unknown): OrderPageResponseDto;
  toPageResponse?(page: unknown): OrderPageResponseDto;
}

@Controller('orders')
export class SearchOrdersController {
  constructor(
    private readonly orderSearchService: OrderSearchService,
    @Optional() private readonly orderHttpMapper?: OrderHttpMapper,
  ) {}

  @Get()
  async search(
    @Query() query: ListOrdersQueryDto,
  ): Promise<OrderPageResponseDto> {
    const input = this.normalizeQuery(query);
    const page = await this.executeSearch(input);

    return this.mapPage(page);
  }

  private normalizeQuery(query: ListOrdersQueryDto): NormalizedSearchQuery {
    const raw = (query ?? {}) as unknown as Record<string, unknown>;

    return {
      customerId: typeof raw.customerId === 'string' ? raw.customerId : '',
      from: readOptionalString(raw.from),
      to: readOptionalString(raw.to),
      limit: readLimit(raw.limit),
      cursor: readOptionalString(raw.cursor),
    };
  }

  private async executeSearch(
    input: NormalizedSearchQuery,
  ): Promise<unknown> {
    const operation = resolveOperation(this.orderSearchService, [
      'execute',
      'search',
      'searchOrders',
      'listOrders',
      'list',
      'findByCustomer',
      'searchByCustomer',
    ]);

    if (!operation) {
      throw new Error(
        'OrderSearchService does not expose a search operation',
      );
    }

    if (operation.length >= 3) {
      return operation.call(
        this.orderSearchService,
        input.customerId,
        input.from,
        input.to,
        input.limit,
        input.cursor,
      );
    }

    const criteria = OrderSearchCriteria.create({
      customerId: input.customerId,
      from: input.from,
      to: input.to,
    });
    const pageRequest = OrderPageRequest.create({
      limit: input.limit,
      cursor: input.cursor,
    });
    const executionInput = Object.assign(criteria, {
      limit: input.limit,
      cursor: input.cursor,
    });

    return operation.call(
      this.orderSearchService,
      executionInput,
      pageRequest,
    );
  }

  private mapPage(page: unknown): OrderPageResponseDto {
    const mapper = this.resolveMapper();

    if (mapper) {
      const operation =
        mapper.toOrderPageResponse ?? mapper.toPageResponse;

      if (typeof operation === 'function') {
        try {
          const response = operation.call(mapper, page);

          if (isOrderPageResponse(response)) {
            return response;
          }
        } catch {
          // El mapeo local conserva el contrato HTTP si el mapper no está disponible.
        }
      }
    }

    return toOrderPageResponse(page);
  }

  private resolveMapper(): OrderPageResponseMapper | undefined {
    const instance = this.orderHttpMapper as unknown as
      | OrderPageResponseMapper
      | undefined;

    if (hasOrderPageResponseMapper(instance)) {
      return instance;
    }

    const exported = OrderHttpMapper as unknown as OrderPageResponseMapper;
    return hasOrderPageResponseMapper(exported) ? exported : undefined;
  }
}

function resolveOperation(
  target: object,
  names: string[],
): Operation | undefined {
  const record = target as Record<string, unknown>;

  for (const name of names) {
    const candidate = record[name];

    if (typeof candidate === 'function') {
      return candidate as Operation;
    }
  }

  return undefined;
}

function readOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value
    : undefined;
}

function readLimit(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    return Number(value);
  }

  return undefined;
}

function hasOrderPageResponseMapper(
  mapper: OrderPageResponseMapper | undefined,
): boolean {
  return (
    mapper !== undefined &&
    mapper !== null &&
    (typeof mapper.toOrderPageResponse === 'function' ||
      typeof mapper.toPageResponse === 'function')
  );
}

function isOrderPageResponse(
  value: unknown,
): value is OrderPageResponseDto {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const candidate = value as { items?: unknown; hasMore?: unknown };

  return (
    Array.isArray(candidate.items) &&
    typeof candidate.hasMore === 'boolean'
  );
}

function toOrderPageResponse(page: unknown): OrderPageResponseDto {
  const snapshot = readPage(page);
  const response: {
    items: OrderResponseDto[];
    nextCursor?: string;
    hasMore: boolean;
  } = {
    items: snapshot.items.map((item) => toOrderResponse(item)),
    hasMore: snapshot.hasMore,
  };

  if (snapshot.nextCursor !== undefined) {
    response.nextCursor = snapshot.nextCursor;
  }

  return response as unknown as OrderPageResponseDto;
}

function readPage(page: unknown): PageSnapshot {
  if (page !== null && typeof page === 'object') {
    const candidate = page as {
      toPrimitives?: () => OrderPagePrimitives;
      items?: unknown;
      nextCursor?: unknown;
      hasMore?: unknown;
    };

    if (typeof candidate.toPrimitives === 'function') {
      const primitives = candidate.toPrimitives();

      return {
        items: Array.isArray(primitives.items) ? primitives.items : [],
        nextCursor:
          typeof primitives.nextCursor === 'string'
            ? primitives.nextCursor
            : undefined,
        hasMore: primitives.hasMore === true,
      };
    }

    if (Array.isArray(candidate.items)) {
      const nextCursor =
        typeof candidate.nextCursor === 'string'
          ? candidate.nextCursor
          : undefined;

      return {
        items: candidate.items,
        nextCursor,
        hasMore:
          typeof candidate.hasMore === 'boolean'
            ? candidate.hasMore
            : nextCursor !== undefined,
      };
    }
  }

  if (Array.isArray(page)) {
    return { items: page, hasMore: false };
  }

  return { items: [], hasMore: false };
}

function toOrderResponse(value: unknown): OrderResponseDto {
  const primitives = readOrderPrimitives(value);
  const response = {
    orderId: primitives.orderId,
    customerId: primitives.customerId,
    lines: Array.isArray(primitives.lines)
      ? primitives.lines.map((line) => toOrderLineResponse(line))
      : [],
    totalAmount: primitives.totalAmount,
    currency: primitives.currency,
    status: primitives.status,
    version: primitives.version,
    createdAt: primitives.createdAt,
    updatedAt: primitives.updatedAt,
  };

  return response as unknown as OrderResponseDto;
}

function readOrderPrimitives(value: unknown): OrderPrimitives {
  if (value !== null && typeof value === 'object') {
    const candidate = value as {
      toPrimitives?: () => OrderPrimitives;
    };

    if (typeof candidate.toPrimitives === 'function') {
      return candidate.toPrimitives();
    }

    return value as OrderPrimitives;
  }

  throw new Error('Invalid order returned by OrderSearchService');
}

function toOrderLineResponse(line: unknown): {
  productId: string;
  quantity: number;
  unitPrice: number;
} {
  const candidate = (line ?? {}) as Record<string, unknown>;

  return {
    productId:
      typeof candidate.productId === 'string' ? candidate.productId : '',
    quantity:
      typeof candidate.quantity === 'number' ? candidate.quantity : 0,
    unitPrice:
      typeof candidate.unitPrice === 'number' ? candidate.unitPrice : 0,
  };
}

// === ARCHIVO: api/src/infrastructure/http/filters/app-exception.filter.ts ===
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  ApplicationError,
  ConfigurationError,
  type ErrorDetails,
  type ErrorResponseBody,
  InvalidCursorError,
  InvalidOrderError,
  InvalidOrderQueryError,
  OrderAlreadyExistsError,
  OrderNotFoundError,
  OrderVersionConflictError,
  PersistenceError,
} from '../../../shared/errors/application-errors';

interface MappedError {
  statusCode: number;
  body: ErrorResponseBody;
  category: string;
}

interface HttpResponseBody extends ErrorResponseBody {
  timestamp: string;
  path: string;
}

@Catch()
export class AppExceptionFilter implements ExceptionFilter<unknown> {
  private readonly logger = new Logger(AppExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request>();
    const mapped = this.mapException(exception);
    const path = request.originalUrl || request.url;
    const body: HttpResponseBody = {
      ...mapped.body,
      timestamp: new Date().toISOString(),
      path,
    };

    this.logException(exception, mapped, request.method, path);
    response.status(mapped.statusCode).json(body);
  }

  private mapException(exception: unknown): MappedError {
    if (exception instanceof ApplicationError) {
      return this.mapApplicationError(exception);
    }

    if (exception instanceof HttpException) {
      return this.mapHttpException(exception);
    }

    return this.mapUnexpectedError(exception);
  }

  private mapApplicationError(error: ApplicationError): MappedError {
    const body = error.toResponse();
    const category = this.resolveApplicationCategory(error);

    return {
      statusCode: error.httpStatus,
      body,
      category,
    };
  }

  private resolveApplicationCategory(error: ApplicationError): string {
    if (
      error instanceof InvalidOrderError ||
      error instanceof InvalidOrderQueryError ||
      error instanceof InvalidCursorError
    ) {
      return 'validation';
    }

    if (error instanceof OrderNotFoundError) {
      return 'not_found';
    }

    if (error instanceof OrderAlreadyExistsError) {
      return 'duplicate';
    }

    if (error instanceof OrderVersionConflictError) {
      return 'version_conflict';
    }

    if (error instanceof PersistenceError) {
      return 'persistence';
    }

    if (error instanceof ConfigurationError) {
      return 'configuration';
    }

    return 'application';
  }

  private mapHttpException(exception: HttpException): MappedError {
    const statusCode = exception.getStatus();
    const rawResponse = exception.getResponse();
    const validationErrors = this.extractValidationMessages(rawResponse);

    if (
      statusCode === HttpStatus.BAD_REQUEST &&
      validationErrors.length > 0
    ) {
      return {
        statusCode,
        category: 'validation',
        body: {
          statusCode,
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: { errors: validationErrors },
        },
      };
    }

    const exposeMessage = statusCode < HttpStatus.INTERNAL_SERVER_ERROR;
    const message = exposeMessage
      ? this.extractHttpMessage(rawResponse) ?? exception.message
      : this.defaultMessage(statusCode);

    return {
      statusCode,
      category: statusCode >= 500 ? 'http_server' : 'http_client',
      body: {
        statusCode,
        code: this.httpCode(statusCode),
        message: message || this.defaultMessage(statusCode),
      },
    };
  }

  private mapUnexpectedError(exception: unknown): MappedError {
    const bodyParserStatus = this.readBodyParserStatus(exception);

    if (bodyParserStatus === HttpStatus.BAD_REQUEST) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        category: 'malformed_request',
        body: {
          statusCode: HttpStatus.BAD_REQUEST,
          code: 'MALFORMED_REQUEST',
          message: 'The request payload is malformed',
        },
      };
    }

    if (bodyParserStatus === HttpStatus.PAYLOAD_TOO_LARGE) {
      return {
        statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
        category: 'payload_too_large',
        body: {
          statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
          code: 'PAYLOAD_TOO_LARGE',
          message: 'The request payload exceeds the allowed size',
        },
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      category: 'unexpected',
      body: {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      },
    };
  }

  private extractValidationMessages(rawResponse: unknown): string[] {
    if (rawResponse === null || typeof rawResponse !== 'object') {
      return [];
    }

    const message = (rawResponse as Record<string, unknown>).message;
    if (!Array.isArray(message)) {
      return [];
    }

    return message.filter(
      (entry): entry is string =>
        typeof entry === 'string' && entry.trim().length > 0,
    );
  }

  private extractHttpMessage(rawResponse: unknown): string | undefined {
    if (typeof rawResponse === 'string' && rawResponse.trim().length > 0) {
      return rawResponse;
    }

    if (rawResponse === null || typeof rawResponse !== 'object') {
      return undefined;
    }

    const message = (rawResponse as Record<string, unknown>).message;

    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }

    if (Array.isArray(message)) {
      const messages = message.filter(
        (entry): entry is string =>
          typeof entry === 'string' && entry.trim().length > 0,
      );
      return messages.length > 0 ? messages.join('; ') : undefined;
    }

    return undefined;
  }

  private readBodyParserStatus(exception: unknown): number | undefined {
    if (exception === null || typeof exception !== 'object') {
      return undefined;
    }

    const candidate = exception as {
      status?: unknown;
      statusCode?: unknown;
      type?: unknown;
    };
    const status =
      typeof candidate.status === 'number'
        ? candidate.status
        : typeof candidate.statusCode === 'number'
          ? candidate.statusCode
          : undefined;

    if (status === HttpStatus.BAD_REQUEST && candidate.type === 'entity.parse.failed') {
      return HttpStatus.BAD_REQUEST;
    }

    if (candidate.type === 'entity.too.large') {
      return HttpStatus.PAYLOAD_TOO_LARGE;
    }

    return undefined;
  }

  private httpCode(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.PAYLOAD_TOO_LARGE:
        return 'PAYLOAD_TOO_LARGE';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'UNPROCESSABLE_ENTITY';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'TOO_MANY_REQUESTS';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'SERVICE_UNAVAILABLE';
      default:
        return statusCode >= 500 ? 'INTERNAL_ERROR' : `HTTP_${statusCode}`;
    }
  }

  private defaultMessage(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'The request is invalid';
      case HttpStatus.UNAUTHORIZED:
        return 'Authentication is required';
      case HttpStatus.FORBIDDEN:
        return 'The requested operation is not allowed';
      case HttpStatus.NOT_FOUND:
        return 'The requested resource was not found';
      case HttpStatus.CONFLICT:
        return 'The request conflicts with the current resource state';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'The request could not be processed';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'Too many requests were received';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'The service is temporarily unavailable';
      default:
        return statusCode >= 500
          ? 'An unexpected error occurred'
          : 'The request could not be completed';
    }
  }

  private logException(
    exception: unknown,
    mapped: MappedError,
    method: string,
    path: string,
  ): void {
    const summary = `${method} ${path} -> ${mapped.statusCode} ${mapped.body.code} [${mapped.category}]`;

    if (mapped.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(summary, this.buildTechnicalTrace(exception));
      return;
    }

    this.logger.warn(`${summary}: ${mapped.body.message}`);
  }

  private buildTechnicalTrace(exception: unknown): string | undefined {
    if (!(exception instanceof Error)) {
      return String(exception);
    }

    const cause = exception.cause;

    if (cause instanceof Error) {
      return `${exception.stack ?? exception.message}\nCaused by: ${cause.stack ?? cause.message}`;
    }

    return exception.stack;
  }
}

export { AppExceptionFilter as ApplicationExceptionFilter };
export type { ErrorDetails };

// === ARCHIVO: api/src/main.ts ===
import 'reflect-metadata';
import 'dotenv/config';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { AppExceptionFilter } from './infrastructure/http/filters/app-exception.filter';

const DEFAULT_HTTP_PORT = 3000;

function resolveHttpPort(): number {
  const configuredPort = process.env.PORT ?? process.env.HTTP_PORT;

  if (configuredPort === undefined || configuredPort.trim().length === 0) {
    return DEFAULT_HTTP_PORT;
  }

  const parsedPort = Number(configuredPort);

  if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65_535) {
    return DEFAULT_HTTP_PORT;
  }

  return parsedPort;
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: false,
      forbidNonWhitelisted: false,
      transformOptions: {
        enableImplicitConversion: true,
      },
      validationError: {
        target: false,
        value: false,
      },
    }),
  );

  app.useGlobalFilters(new AppExceptionFilter());
  app.enableShutdownHooks();

  const port = resolveHttpPort();
  await app.listen(port, '0.0.0.0');

  new Logger('Bootstrap').log(`Orders API listening on port ${port}`);
}

void bootstrap().catch((error: unknown) => {
  const detail =
    error instanceof Error ? (error.stack ?? error.message) : String(error);

  new Logger('Bootstrap').error(`Orders API failed to start: ${detail}`);
  process.exitCode = 1;
});

// === ARCHIVO: api/src/app.module.ts ===
import { Module, type Provider } from '@nestjs/common';
import {
  DynamoDBClient,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

import { CreateOrderService } from './application/orders/create-order.service';
import { DeleteOrderService } from './application/orders/delete-order.service';
import { OrderReadService } from './application/orders/order-read.service';
import { OrderSearchService } from './application/orders/order-search.service';
import { UpdateOrderService } from './application/orders/update-order.service';
import { type IdGenerator } from './domain/port/id-generator';
import { type OrderCreatorRepository } from './domain/port/order-creator.repository';
import { type OrderDeleteRepository } from './domain/port/order-delete.repository';
import { type OrderReaderRepository } from './domain/port/order-reader.repository';
import { type OrderSearchRepository } from './domain/port/order-search.repository';
import { type OrderUpdateRepository } from './domain/port/order-update.repository';
import { DYNAMODB_DOCUMENT_CLIENT } from './infrastructure/config/dynamodb.provider';
import { CreateOrderController } from './infrastructure/http/controllers/create-order.controller';
import { DeleteOrderController } from './infrastructure/http/controllers/delete-order.controller';
import { GetOrderController } from './infrastructure/http/controllers/get-order.controller';
import { SearchOrdersController } from './infrastructure/http/controllers/search-orders.controller';
import { UpdateOrderController } from './infrastructure/http/controllers/update-order.controller';
import { OrderHttpMapper } from './infrastructure/http/mappers/order-http.mapper';
import { RandomIdGenerator } from './infrastructure/id/random-id.generator';
import { DynamoOrderSearchRepository } from './infrastructure/persistence/dynamodb/dynamo-order-search.repository';
import { DynamoOrderDeleter } from './infrastructure/persistence/dynamodb/dynamo-order.deleter';
import { DynamoOrderReader } from './infrastructure/persistence/dynamodb/dynamo-order.reader';
import { DynamoOrderRepository } from './infrastructure/persistence/dynamodb/dynamo-order.repository';
import { DynamoOrderUpdater } from './infrastructure/persistence/dynamodb/dynamo-order.updater';

const ORDER_CREATOR_REPOSITORY = 'orders.OrderCreatorRepository';
const ORDER_READER_REPOSITORY = 'orders.OrderReaderRepository';
const ORDER_UPDATE_REPOSITORY = 'orders.OrderUpdateRepository';
const ORDER_DELETE_REPOSITORY = 'orders.OrderDeleteRepository';
const ORDER_SEARCH_REPOSITORY = 'orders.OrderSearchRepository';
const ID_GENERATOR = 'orders.IdGenerator';

function firstEnvironmentValue(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name]?.trim();

    if (value !== undefined && value.length > 0) {
      return value;
    }
  }

  return undefined;
}

function buildDynamoDbClientConfiguration(): DynamoDBClientConfig {
  const region =
    firstEnvironmentValue(
      'AWS_REGION',
      'AWS_DEFAULT_REGION',
      'DYNAMODB_REGION',
    ) ?? 'us-east-1';
  const endpoint =
    firstEnvironmentValue(
      'DYNAMODB_ENDPOINT',
      'DYNAMODB_ENDPOINT_URL',
      'AWS_ENDPOINT_URL_DYNAMODB',
    ) ?? 'http://localhost:8000';
  const accessKeyId = firstEnvironmentValue('AWS_ACCESS_KEY_ID');
  const secretAccessKey = firstEnvironmentValue('AWS_SECRET_ACCESS_KEY');
  const sessionToken = firstEnvironmentValue('AWS_SESSION_TOKEN');

  const configuration: DynamoDBClientConfig = {
    region,
    endpoint,
    maxAttempts: 1,
  };

  if (accessKeyId !== undefined && secretAccessKey !== undefined) {
    configuration.credentials = {
      accessKeyId,
      secretAccessKey,
      ...(sessionToken !== undefined ? { sessionToken } : {}),
    };
  }

  return configuration;
}

const dynamoDbDocumentClientProvider: Provider = {
  provide: DYNAMODB_DOCUMENT_CLIENT,
  useFactory: (): DynamoDBDocumentClient => {
    const client = new DynamoDBClient(buildDynamoDbClientConfiguration());

    return DynamoDBDocumentClient.from(client, {
      marshallOptions: {
        removeUndefinedValues: true,
        convertClassInstanceToMap: true,
      },
    });
  },
};

const persistenceProviders: Provider[] = [
  {
    provide: ORDER_CREATOR_REPOSITORY,
    useClass: DynamoOrderRepository,
  },
  {
    provide: ORDER_READER_REPOSITORY,
    useClass: DynamoOrderReader,
  },
  {
    provide: ORDER_UPDATE_REPOSITORY,
    useClass: DynamoOrderUpdater,
  },
  {
    provide: ORDER_DELETE_REPOSITORY,
    useClass: DynamoOrderDeleter,
  },
  {
    provide: ORDER_SEARCH_REPOSITORY,
    useClass: DynamoOrderSearchRepository,
  },
  {
    provide: ID_GENERATOR,
    useClass: RandomIdGenerator,
  },
];

const applicationProviders: Provider[] = [
  {
    provide: CreateOrderService,
    useFactory: (
      orderCreator: OrderCreatorRepository,
      idGenerator: IdGenerator,
    ): CreateOrderService =>
      new CreateOrderService(orderCreator, idGenerator),
    inject: [ORDER_CREATOR_REPOSITORY, ID_GENERATOR],
  },
  {
    provide: OrderReadService,
    useFactory: (
      orderReader: OrderReaderRepository,
    ): OrderReadService => new OrderReadService(orderReader),
    inject: [ORDER_READER_REPOSITORY],
  },
  {
    provide: UpdateOrderService,
    useFactory: (
      orderReader: OrderReaderRepository,
      orderUpdater: OrderUpdateRepository,
    ): UpdateOrderService =>
      new UpdateOrderService(orderReader, orderUpdater),
    inject: [ORDER_READER_REPOSITORY, ORDER_UPDATE_REPOSITORY],
  },
  {
    provide: DeleteOrderService,
    useFactory: (
      orderDeleteRepository: OrderDeleteRepository,
    ): DeleteOrderService => new DeleteOrderService(orderDeleteRepository),
    inject: [ORDER_DELETE_REPOSITORY],
  },
  {
    provide: OrderSearchService,
    useFactory: (
      orderSearchRepository: OrderSearchRepository,
    ): OrderSearchService => new OrderSearchService(orderSearchRepository),
    inject: [ORDER_SEARCH_REPOSITORY],
  },
  {
    provide: OrderHttpMapper,
    useClass: OrderHttpMapper,
  },
];

@Module({
  controllers: [
    CreateOrderController,
    GetOrderController,
    SearchOrdersController,
    UpdateOrderController,
    DeleteOrderController,
  ],
  providers: [
    dynamoDbDocumentClientProvider,
    ...persistenceProviders,
    ...applicationProviders,
  ],
})
export class AppModule {}

// === ARCHIVO: client/src/main.tsx ===
import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import * as AppModule from './app/App';

const appModule = AppModule as {
  default?: ComponentType;
  App?: ComponentType;
};

const App = appModule.default ?? appModule.App;

if (!App) {
  throw new Error('No se encontró el componente raíz en src/app/App.tsx.');
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No se encontró el elemento raíz con id "root" en index.html.');
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);

// === ARCHIVO: client/package.json ===
{
  "name": "reto-react",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc --noEmit && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "@tanstack/react-query": "5.108.7",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "react-router-dom": "7.18.7",
    "vitest": "4.0.18"
  },
  "devDependencies": {
    "@types/react": "18.3.31",
    "@types/react-dom": "18.3.7",
    "@vitejs/plugin-react": "4.7.0",
    "typescript": "5.7.3",
    "vite": "5.4.21"
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": [
      "ES2020",
      "DOM",
      "DOM.Iterable"
    ],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "strictPropertyInitialization": false,
    "noEmit": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "useDefineForClassFields": true,
    "types": [
      "vite/client"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "src/**/*.test.ts",
    "src/**/*.test.tsx",
    "src/**/*.spec.ts",
    "src/**/*.spec.tsx"
  ]
}

// === ARCHIVO: client/vite.config.ts ===
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [react()] });

// === ARCHIVO: client/index.html ===
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reto</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

// === ARCHIVO: client/src/vite-env.d.ts ===
/// <reference types="vite/client" />

// === ARCHIVO: client/src/shared/config/runtime-config.ts ===
export const DEFAULT_API_BASE_URL = 'http://localhost:3000';
export const DEFAULT_REQUEST_TIMEOUT_MS = 10_000;

export interface RuntimeConfig {
  readonly apiBaseUrl: string;
  readonly requestTimeoutMs: number;
  readonly mode: string;
  readonly isDevelopment: boolean;
}

export interface PublicRuntimeEnvironment {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly MODE?: string;
  readonly DEV?: boolean;
}

/**
 * Normaliza la URL pública de la API. Solo se admiten variables VITE_ sin
 * credenciales: cualquier secreto debe permanecer en el servidor.
 */
export function normalizeApiBaseUrl(
  value: string | undefined,
  fallback: string = DEFAULT_API_BASE_URL,
): string {
  const safeFallback = fallback.trim().replace(/\/+$/, '') || DEFAULT_API_BASE_URL;
  const candidate = value?.trim();

  if (!candidate) {
    return safeFallback;
  }

  const withoutTrailingSlashes = candidate.replace(/\/+$/, '');
  if (!withoutTrailingSlashes) {
    return safeFallback;
  }

  if (
    /^https?:\/\//i.test(withoutTrailingSlashes) ||
    withoutTrailingSlashes.startsWith('/')
  ) {
    return withoutTrailingSlashes;
  }

  return `http://${withoutTrailingSlashes}`;
}

export function parseRequestTimeout(value: string | undefined): number {
  if (!value?.trim()) {
    return DEFAULT_REQUEST_TIMEOUT_MS;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_REQUEST_TIMEOUT_MS;
  }

  return Math.max(1, Math.floor(parsed));
}

export function createRuntimeConfig(env: PublicRuntimeEnvironment): RuntimeConfig {
  const mode = env.MODE?.trim() || (env.DEV === false ? 'production' : 'development');

  return {
    apiBaseUrl: normalizeApiBaseUrl(env.VITE_API_BASE_URL),
    requestTimeoutMs: parseRequestTimeout(env.VITE_API_TIMEOUT_MS),
    mode,
    isDevelopment: mode !== 'production',
  };
}

export const runtimeConfig: RuntimeConfig = createRuntimeConfig(import.meta.env);

export const API_BASE_URL = runtimeConfig.apiBaseUrl;
export const REQUEST_TIMEOUT_MS = runtimeConfig.requestTimeoutMs;

export function buildApiUrl(
  path: string,
  baseUrl: string = runtimeConfig.apiBaseUrl,
): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const normalizedBaseUrl = normalizeApiBaseUrl(baseUrl);
  const normalizedPath = path.replace(/^\/+/, '');

  return normalizedPath
    ? `${normalizedBaseUrl}/${normalizedPath}`
    : normalizedBaseUrl;
}

export default runtimeConfig;

// === ARCHIVO: client/src/shared/http/api-error.ts ===
export interface ApiErrorOptions {
  readonly status: number;
  readonly code?: string;
  readonly body?: unknown;
  readonly url?: string;
  readonly cause?: unknown;
}

/**
 * Error uniforme para respuestas HTTP y fallos de transporte. El estado cero
 * representa un problema ocurrido antes de recibir una respuesta del servidor.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly body: unknown;
  readonly url?: string;
  readonly cause?: unknown;

  constructor(message: string, options: ApiErrorOptions) {
    super(message);
    this.name = 'ApiError';
    this.status = Number.isFinite(options.status) ? options.status : 0;
    this.code = options.code?.trim() || 'API_ERROR';
    this.body = options.body;
    this.url = options.url;
    this.cause = options.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  get isHttpError(): boolean {
    return this.status > 0;
  }

  get isTimeout(): boolean {
    return this.code === 'TIMEOUT';
  }

  get isNetworkError(): boolean {
    return this.code === 'NETWORK_ERROR';
  }

  get isAborted(): boolean {
    return this.code === 'REQUEST_ABORTED';
  }

  hasStatus(status: number): boolean {
    return this.status === status;
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      status: this.status,
      code: this.code,
      body: this.body,
      url: this.url,
    };
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function readApiErrorCode(body: unknown): string | undefined {
  if (!isRecord(body)) {
    return undefined;
  }

  const candidates = [body.code, body.errorCode, body.error];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  return undefined;
}

export function readErrorMessage(body: unknown): string | undefined {
  if (typeof body === 'string' && body.trim()) {
    return body.trim();
  }

  if (!isRecord(body)) {
    return undefined;
  }

  const candidates = [body.message, body.detail, body.title, body.error];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  if (Array.isArray(body.errors)) {
    const messages = body.errors
      .map((entry) => {
        if (typeof entry === 'string') {
          return entry;
        }
        if (isRecord(entry) && typeof entry.message === 'string') {
          return entry.message;
        }
        return undefined;
      })
      .filter((message): message is string => Boolean(message?.trim()));

    if (messages.length > 0) {
      return messages.join(' ');
    }
  }

  return undefined;
}

export function getErrorMessage(
  error: unknown,
  fallback = 'Ocurrió un error inesperado al comunicarse con la API.',
): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error.trim();
  }

  return fallback;
}

export default ApiError;

// === ARCHIVO: client/src/shared/http/http-client.ts ===
import {
  ApiError,
  isApiError,
  readApiErrorCode,
  readErrorMessage,
} from './api-error';
import { buildApiUrl, runtimeConfig } from '../config/runtime-config';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type QueryParameter = string | number | boolean;
export type QueryParameterValue =
  | QueryParameter
  | readonly QueryParameter[]
  | null
  | undefined;
export type QueryParameters = Record<string, QueryParameterValue>;

export interface HttpRequestOptions {
  readonly query?: QueryParameters;
  readonly headers?: HeadersInit;
  readonly signal?: AbortSignal;
  readonly timeoutMs?: number;
}

export interface HttpRequest<TBody = unknown> extends HttpRequestOptions {
  readonly path: string;
  readonly method?: HttpMethod;
  readonly body?: TBody;
}

export type FetchImplementation = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

export interface HttpClientConfig {
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
  readonly fetchImplementation?: FetchImplementation;
  readonly defaultHeaders?: HeadersInit;
}

function appendQueryValue(
  searchParams: URLSearchParams,
  key: string,
  value: QueryParameter | null | undefined,
): void {
  if (value === null || value === undefined) {
    return;
  }

  if (typeof value === 'number' && !Number.isFinite(value)) {
    return;
  }

  const serialized = String(value);
  if (serialized.length > 0) {
    searchParams.append(key, serialized);
  }
}

export function serializeQueryParameters(query?: QueryParameters): string {
  if (!query) {
    return '';
  }

  const searchParams = new URLSearchParams();

  for (const [key, rawValue] of Object.entries(query)) {
    if (Array.isArray(rawValue)) {
      for (const item of rawValue) {
        appendQueryValue(searchParams, key, item);
      }
      continue;
    }

    appendQueryValue(
      searchParams,
      key,
      rawValue as QueryParameter | null | undefined,
    );
  }

  return searchParams.toString();
}

function resolveTimeout(value: number | undefined, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.max(1, Math.floor(value));
  }

  return fallback;
}

function relayAbortSignal(
  signal: AbortSignal | undefined,
  controller: AbortController,
): () => void {
  if (!signal) {
    return () => undefined;
  }

  if (signal.aborted) {
    controller.abort();
    return () => undefined;
  }

  const abort = () => controller.abort();
  signal.addEventListener('abort', abort, { once: true });

  return () => signal.removeEventListener('abort', abort);
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

function looksLikeJson(text: string): boolean {
  const firstCharacter = text.trimStart().charAt(0);
  return firstCharacter === '{' || firstCharacter === '[';
}

async function readResponseBody(response: Response): Promise<unknown> {
  if (
    response.status === 204 ||
    response.status === 205 ||
    response.headers.get('content-length') === '0'
  ) {
    return undefined;
  }

  const text = await response.text();
  if (!text) {
    return undefined;
  }

  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (contentType.includes('json') || looksLikeJson(text)) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  return text;
}

function createResponseError(
  response: Response,
  body: unknown,
  url: string,
): ApiError {
  const statusText = response.statusText ? ` ${response.statusText}` : '';
  const message =
    readErrorMessage(body) ??
    `La API respondió con estado ${response.status}${statusText}.`;

  return new ApiError(message, {
    status: response.status,
    code: readApiErrorCode(body) ?? `HTTP_${response.status}`,
    body,
    url,
  });
}

/**
 * Cliente fetch sin dependencias externas. Centraliza JSON, query strings,
 * cancelación, timeout y la conversión de fallos a ApiError.
 */
export class HttpClient {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImplementation: FetchImplementation;
  private readonly defaultHeaders: HeadersInit | undefined;

  constructor(config: HttpClientConfig = {}) {
    this.baseUrl = config.baseUrl ?? runtimeConfig.apiBaseUrl;
    this.timeoutMs = resolveTimeout(config.timeoutMs, runtimeConfig.requestTimeoutMs);
    this.fetchImplementation =
      config.fetchImplementation ??
      ((input: RequestInfo | URL, init?: RequestInit) =>
        globalThis.fetch(input, init));
    this.defaultHeaders = config.defaultHeaders;
  }

  async request<TResponse, TBody = undefined>(
    request: HttpRequest<TBody>,
  ): Promise<TResponse> {
    const method = request.method ?? 'GET';
    const url = this.resolveUrl(request.path, request.query);
    const controller = new AbortController();
    const timeoutMs = resolveTimeout(request.timeoutMs, this.timeoutMs);
    let didTimeout = false;

    const timeoutId = setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, timeoutMs);
    const detachAbort = relayAbortSignal(request.signal, controller);

    try {
      const headers = this.createHeaders(request.headers);
      const serializedBody = this.serializeBody(request.body, headers, url);

      const response = await this.fetchImplementation(url, {
        method,
        headers,
        body: serializedBody,
        signal: controller.signal,
      });
      const responseBody = await readResponseBody(response);

      if (!response.ok) {
        throw createResponseError(response, responseBody, url);
      }

      return responseBody as TResponse;
    } catch (error) {
      if (isApiError(error)) {
        throw error;
      }

      if (didTimeout) {
        throw new ApiError(
          `La solicitud superó el tiempo máximo de ${timeoutMs} ms.`,
          { status: 0, code: 'TIMEOUT', url, cause: error },
        );
      }

      if (request.signal?.aborted || isAbortError(error)) {
        throw new ApiError('La solicitud fue cancelada antes de completarse.', {
          status: 0,
          code: 'REQUEST_ABORTED',
          url,
          cause: error,
        });
      }

      throw new ApiError(
        'No fue posible comunicarse con la API. Verifica que el servicio esté disponible.',
        { status: 0, code: 'NETWORK_ERROR', url, cause: error },
      );
    } finally {
      clearTimeout(timeoutId);
      detachAbort();
    }
  }

  get<TResponse>(
    path: string,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>({ ...options, path, method: 'GET' });
  }

  post<TResponse, TBody>(
    path: string,
    body: TBody,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse, TBody>({
      ...options,
      path,
      method: 'POST',
      body,
    });
  }

  put<TResponse, TBody>(
    path: string,
    body: TBody,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse, TBody>({
      ...options,
      path,
      method: 'PUT',
      body,
    });
  }

  patch<TResponse, TBody>(
    path: string,
    body: TBody,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse, TBody>({
      ...options,
      path,
      method: 'PATCH',
      body,
    });
  }

  delete<TResponse>(
    path: string,
    options: HttpRequestOptions = {},
  ): Promise<TResponse> {
    return this.request<TResponse>({ ...options, path, method: 'DELETE' });
  }

  private resolveUrl(path: string, query?: QueryParameters): string {
    const url = buildApiUrl(path, this.baseUrl);
    const serializedQuery = serializeQueryParameters(query);

    if (!serializedQuery) {
      return url;
    }

    return `${url}${url.includes('?') ? '&' : '?'}${serializedQuery}`;
  }

  private createHeaders(requestHeaders?: HeadersInit): Headers {
    const headers = new Headers(this.defaultHeaders);
    new Headers(requestHeaders).forEach((value, key) => headers.set(key, value));

    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }

    return headers;
  }

  private serializeBody(
    body: unknown,
    headers: Headers,
    url: string,
  ): string | undefined {
    if (body === undefined) {
      return undefined;
    }

    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    try {
      return JSON.stringify(body);
    } catch (error) {
      throw new ApiError('No fue posible serializar el cuerpo de la solicitud.', {
        status: 0,
        code: 'REQUEST_SERIALIZATION_ERROR',
        url,
        cause: error,
      });
    }
  }
}

export function createHttpClient(config: HttpClientConfig = {}): HttpClient {
  return new HttpClient(config);
}

export const httpClient = new HttpClient();

export default httpClient;

// === ARCHIVO: client/src/features/orders/model/order.ts ===
export interface OrderLineInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderLineResponse {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export type OrderLine = OrderLineResponse;
export type OrderStatus = string;

export const ORDER_STATUS_OPTIONS = ['PENDING', 'CONFIRMED', 'CANCELLED'] as const;
export type SuggestedOrderStatus = (typeof ORDER_STATUS_OPTIONS)[number];

export const DEFAULT_ORDER_CURRENCY = 'COP';
export const DEFAULT_ORDER_PAGE_SIZE = 20;

export interface Order {
  orderId: string;
  customerId: string;
  lines: OrderLineResponse[];
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  customerId: string;
  lines: OrderLineInput[];
  currency: string;
}

export interface UpdateOrderInput {
  version: number;
  status?: string;
  lines?: OrderLineInput[];
  currency?: string;
}

export interface OrderSearchCriteria {
  customerId: string;
  from?: string;
  to?: string;
  limit?: number;
  cursor?: string;
}

export interface OrderPage {
  items: Order[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface DeleteOrderResult {
  orderId: string;
  deleted: boolean;
}

export interface OrderDraftIssue {
  field: string;
  message: string;
}

export type OrderResponse = Order;
export type CreateOrderRequest = CreateOrderInput;
export type UpdateOrderRequest = UpdateOrderInput;
export type ListOrdersQuery = OrderSearchCriteria;
export type OrderPageResponse = OrderPage;
export type DeleteOrderResponse = DeleteOrderResult;
export type OrderFilters = OrderSearchCriteria;
export type CreateOrderCommand = CreateOrderInput;
export type UpdateOrderCommand = UpdateOrderInput;

export function createEmptyOrderLine(): OrderLineInput {
  return { productId: '', quantity: 1, unitPrice: 0 };
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getOrderLineSubtotal(line: OrderLineInput): number {
  if (
    !Number.isFinite(line.quantity) ||
    !Number.isFinite(line.unitPrice) ||
    line.quantity <= 0 ||
    line.unitPrice < 0
  ) {
    return 0;
  }

  return roundMoney(line.quantity * line.unitPrice);
}

export function calculateOrderTotal(lines: readonly OrderLineInput[]): number {
  return roundMoney(
    lines.reduce((total, line) => total + getOrderLineSubtotal(line), 0),
  );
}

export function normalizeOrderLine(line: OrderLineInput): OrderLineInput {
  return {
    productId: line.productId.trim(),
    quantity: Number.isFinite(line.quantity) ? line.quantity : 0,
    unitPrice: Number.isFinite(line.unitPrice) ? line.unitPrice : 0,
  };
}

export function validateOrderDraft(input: CreateOrderInput): OrderDraftIssue[] {
  const issues: OrderDraftIssue[] = [];

  if (!input.customerId.trim()) {
    issues.push({
      field: 'customerId',
      message: 'El identificador del cliente es obligatorio.',
    });
  }

  if (!/^[A-Za-z]{3}$/.test(input.currency.trim())) {
    issues.push({
      field: 'currency',
      message: 'La moneda debe usar un código ISO de tres letras.',
    });
  }

  if (!Array.isArray(input.lines) || input.lines.length === 0) {
    issues.push({
      field: 'lines',
      message: 'La orden debe contener al menos una línea.',
    });
    return issues;
  }

  input.lines.forEach((line, index) => {
    if (!line.productId.trim()) {
      issues.push({
        field: `lines.${index}.productId`,
        message: 'El producto es obligatorio.',
      });
    }

    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      issues.push({
        field: `lines.${index}.quantity`,
        message: 'La cantidad debe ser un entero mayor que cero.',
      });
    }

    if (!Number.isFinite(line.unitPrice) || line.unitPrice < 0) {
      issues.push({
        field: `lines.${index}.unitPrice`,
        message: 'El precio unitario debe ser un número mayor o igual que cero.',
      });
    }
  });

  return issues;
}

export function isValidOrderVersion(version: number): boolean {
  return Number.isInteger(version) && version > 0;
}

export function canEditOrder(order: Order): boolean {
  return order.status.trim().toUpperCase() !== 'CANCELLED';
}

export function formatOrderAmount(
  amount: number,
  currency: string,
  locale = 'es-CO',
): string {
  const normalizedCurrency = currency.trim().toUpperCase();

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: normalizedCurrency,
    }).format(amount);
  } catch {
    return `${normalizedCurrency} ${roundMoney(amount).toFixed(2)}`;
  }
}

export function formatOrderDate(isoDate: string, locale = 'es-CO'): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

// === ARCHIVO: client/src/features/orders/model/order-errors.ts ===
import {
  ApiError,
  isApiError,
  readErrorMessage,
} from '../../../shared/http/api-error';

export type OrderErrorKind =
  | 'VALIDATION'
  | 'NOT_FOUND'
  | 'VERSION_CONFLICT'
  | 'GATEWAY'
  | 'UNKNOWN';

export type OrderFieldErrors = Readonly<Record<string, string>>;

export interface OrderErrorMetadata {
  readonly cause?: unknown;
  readonly code?: string;
  readonly status?: number;
  readonly fieldErrors?: OrderFieldErrors;
  readonly retryable?: boolean;
}

/**
 * Error base que pueden presentar los componentes sin conocer detalles HTTP.
 */
export class OrderError extends Error {
  readonly kind: OrderErrorKind;
  readonly code: string;
  readonly status?: number;
  readonly fieldErrors: OrderFieldErrors;
  readonly retryable: boolean;
  readonly cause?: unknown;

  constructor(
    message: string,
    kind: OrderErrorKind,
    metadata: OrderErrorMetadata = {},
  ) {
    super(message);
    this.name = new.target.name;
    this.kind = kind;
    this.code = metadata.code ?? 'ORDER_ERROR';
    this.status = metadata.status;
    this.fieldErrors = metadata.fieldErrors ?? {};
    this.retryable = metadata.retryable ?? false;
    this.cause = metadata.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  hasFieldErrors(): boolean {
    return Object.keys(this.fieldErrors).length > 0;
  }
}

export class OrderValidationError extends OrderError {
  constructor(
    message = 'Revisa los datos de la orden antes de continuar.',
    fieldErrors: OrderFieldErrors = {},
    metadata: OrderErrorMetadata = {},
  ) {
    super(message, 'VALIDATION', {
      ...metadata,
      code: metadata.code ?? 'ORDER_VALIDATION_ERROR',
      fieldErrors,
      retryable: false,
    });
  }
}

export class OrderNotFoundError extends OrderError {
  readonly orderId?: string;

  constructor(orderId?: string, metadata: OrderErrorMetadata = {}) {
    const suffix = orderId ? ` (${orderId})` : '';
    super(
      `La orden solicitada${suffix} no existe o ya no está disponible.`,
      'NOT_FOUND',
      {
        ...metadata,
        code: metadata.code ?? 'ORDER_NOT_FOUND',
        retryable: false,
      },
    );
    this.orderId = orderId;
  }
}

export class OrderVersionConflictError extends OrderError {
  readonly currentVersion?: number;

  constructor(
    message = 'La orden fue modificada por otra operación. Recarga los datos antes de reintentar.',
    metadata: OrderErrorMetadata & { readonly currentVersion?: number } = {},
  ) {
    super(message, 'VERSION_CONFLICT', {
      ...metadata,
      code: metadata.code ?? 'ORDER_VERSION_CONFLICT',
      retryable: false,
    });
    this.currentVersion = metadata.currentVersion;
  }
}

export class OrdersGatewayError extends OrderError {
  constructor(
    message = 'No fue posible completar la operación con el servicio de órdenes.',
    metadata: OrderErrorMetadata = {},
  ) {
    super(message, 'GATEWAY', {
      ...metadata,
      code: metadata.code ?? 'ORDERS_GATEWAY_ERROR',
      retryable: metadata.retryable ?? true,
    });
  }
}

export { OrdersGatewayError as OrderGatewayError };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function extractOrderFieldErrors(body: unknown): OrderFieldErrors {
  if (!isRecord(body)) {
    return {};
  }

  const fieldErrors: Record<string, string> = {};
  const candidates = [body.fieldErrors, body.errors];

  for (const candidate of candidates) {
    if (isRecord(candidate)) {
      for (const [field, value] of Object.entries(candidate)) {
        if (typeof value === 'string' && value.trim()) {
          fieldErrors[field] = value.trim();
        } else if (
          Array.isArray(value) &&
          typeof value[0] === 'string' &&
          value[0].trim()
        ) {
          fieldErrors[field] = value[0].trim();
        }
      }
    }

    if (Array.isArray(candidate)) {
      for (const entry of candidate) {
        if (!isRecord(entry) || typeof entry.message !== 'string') {
          continue;
        }

        const field = [entry.field, entry.path, entry.name].find(
          (value): value is string => typeof value === 'string' && Boolean(value),
        );

        if (field) {
          fieldErrors[field] = entry.message;
        }
      }
    }
  }

  return fieldErrors;
}

function readCurrentVersion(body: unknown): number | undefined {
  if (!isRecord(body)) {
    return undefined;
  }

  const candidate = body.currentVersion ?? body.version;
  return typeof candidate === 'number' && Number.isInteger(candidate)
    ? candidate
    : undefined;
}

export function toOrderError(error: unknown, orderId?: string): OrderError {
  if (error instanceof OrderError) {
    return error;
  }

  if (isApiError(error)) {
    const metadata: OrderErrorMetadata = {
      cause: error,
      code: error.code,
      status: error.status,
    };

    if (error.status === 400 || error.status === 422) {
      return new OrderValidationError(
        error.message,
        extractOrderFieldErrors(error.body),
        metadata,
      );
    }

    if (error.status === 404) {
      return new OrderNotFoundError(orderId, metadata);
    }

    if (error.status === 409) {
      return new OrderVersionConflictError(
        readErrorMessage(error.body) ??
          'La versión enviada ya no coincide con la versión almacenada.',
        {
          ...metadata,
          currentVersion: readCurrentVersion(error.body),
        },
      );
    }

    return new OrdersGatewayError(error.message, {
      ...metadata,
      retryable: error.status === 0 || error.status >= 500,
    });
  }

  if (error instanceof Error) {
    return new OrdersGatewayError(error.message, {
      cause: error,
      code: 'UNEXPECTED_GATEWAY_ERROR',
      retryable: true,
    });
  }

  return new OrdersGatewayError(undefined, {
    cause: error,
    code: 'UNKNOWN_GATEWAY_ERROR',
    retryable: true,
  });
}

export function isOrderError(error: unknown): error is OrderError {
  return error instanceof OrderError;
}

export function toOrderErrorMessage(error: unknown, orderId?: string): string {
  return toOrderError(error, orderId).message;
}

// === ARCHIVO: client/src/features/orders/ports/orders-gateway.ts ===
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

// === ARCHIVO: client/src/features/orders/components/OrderCreateForm.tsx ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
// src/features/orders/components/OrderCreateForm.tsx
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { ReactElement } from 'react';

import type { Order, OrderLineInput } from '../model/order';
import type { OrdersGateway } from '../ports/orders-gateway';

export interface OrderCreateFormProps {
  gateway?: OrdersGateway;
  ordersGateway?: OrdersGateway;
  initialCustomerId?: string;
  customerId?: string;
  defaultCustomerId?: string;
  initialCurrency?: string;
  currency?: string;
  defaultCurrency?: string;
  onCreated?: (order: Order) => void;
  onOrderCreated?: (order: Order) => void;
  onSuccess?: (order: Order) => void;
  onCancel?: () => void;
  className?: string;
}

interface OrderLineDraft {
  key: string;
  productId: string;
  quantity: string;
  unitPrice: string;
}

let lineSequence = 0;

function createLineDraft(
  overrides: Partial<Omit<OrderLineDraft, 'key'>> = {},
): OrderLineDraft {
  lineSequence += 1;
  return {
    key: `create-order-line-${lineSequence}`,
    productId: '',
    quantity: '1',
    unitPrice: '0',
    ...overrides,
  };
}

function parseDecimal(value: string): number {
  return Number(value.trim().replace(',', '.'));
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error;
  }

  return fallback;
}

function normalizeLines(drafts: readonly OrderLineDraft[]): {
  lines: OrderLineInput[];
  issues: string[];
} {
  const lines: OrderLineInput[] = [];
  const issues: string[] = [];

  drafts.forEach((draft, index) => {
    const productId = draft.productId.trim();
    const quantity = parseDecimal(draft.quantity);
    const unitPrice = parseDecimal(draft.unitPrice);
    const lineLabel = `Línea ${index + 1}`;

    if (!productId) {
      issues.push(`${lineLabel}: ingresa el identificador del producto.`);
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      issues.push(`${lineLabel}: la cantidad debe ser mayor que cero.`);
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      issues.push(`${lineLabel}: el precio unitario no puede ser negativo.`);
    }

    if (
      productId &&
      Number.isFinite(quantity) &&
      quantity > 0 &&
      Number.isFinite(unitPrice) &&
      unitPrice >= 0
    ) {
      lines.push({ productId, quantity, unitPrice });
    }
  });

  if (drafts.length === 0) {
    issues.push('Agrega al menos una línea a la orden.');
  }

  return { lines, issues };
}

function calculateTotal(lines: readonly OrderLineInput[]): number {
  const total = lines.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice,
    0,
  );
  return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function OrderCreateForm(
  props: OrderCreateFormProps,
): ReactElement {
  throw new Error('TODO(reto): OrderCreateForm');
}

export default OrderCreateForm;

// === ARCHIVO: client/src/features/orders/components/OrderEditor.tsx ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
// src/features/orders/components/OrderEditor.tsx
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { ReactElement } from 'react';

import type { Order, OrderLineInput } from '../model/order';
import type { OrdersGateway } from '../ports/orders-gateway';

export interface OrderEditorProps {
  gateway?: OrdersGateway;
  ordersGateway?: OrdersGateway;
  orderId?: string;
  order?: Order;
  initialOrder?: Order;
  onUpdated?: (order: Order) => void;
  onSaved?: (order: Order) => void;
  onSave?: (order: Order) => void;
  onOrderUpdated?: (order: Order) => void;
  onSuccess?: (order: Order) => void;
  onConflict?: (error: unknown) => void;
  onSaveError?: (error: unknown) => void;
  onCancel?: () => void;
  className?: string;
}

type LoadState = 'loading' | 'ready' | 'not-found' | 'error';

interface OrderLineDraft {
  key: string;
  productId: string;
  quantity: string;
  unitPrice: string;
}

let editorLineSequence = 0;

function nextDraftKey(): string {
  editorLineSequence += 1;
  return `editor-order-line-${editorLineSequence}`;
}

function orderToDrafts(order: Order | null): OrderLineDraft[] {
  if (!order || order.lines.length === 0) {
    return [
      {
        key: nextDraftKey(),
        productId: '',
        quantity: '1',
        unitPrice: '0',
      },
    ];
  }

  return order.lines.map((line) => ({
    key: nextDraftKey(),
    productId: line.productId,
    quantity: String(line.quantity),
    unitPrice: String(line.unitPrice),
  }));
}

function parseDecimal(value: string): number {
  return Number(value.trim().replace(',', '.'));
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error;
  }

  return fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function errorText(error: unknown): string {
  if (!isRecord(error)) {
    return '';
  }

  const code = typeof error.code === 'string' ? error.code : '';
  const message = typeof error.message === 'string' ? error.message : '';
  return `${code} ${message}`;
}

function normalizeLines(drafts: readonly OrderLineDraft[]): {
  lines: OrderLineInput[];
  issues: string[];
} {
  const lines: OrderLineInput[] = [];
  const issues: string[] = [];

  if (drafts.length === 0) {
    return {
      lines,
      issues: ['La orden debe conservar al menos una línea.'],
    };
  }

  drafts.forEach((draft, index) => {
    const productId = draft.productId.trim();
    const quantity = parseDecimal(draft.quantity);
    const unitPrice = parseDecimal(draft.unitPrice);
    const lineLabel = `Línea ${index + 1}`;

    if (!productId) {
      issues.push(`${lineLabel}: ingresa el identificador del producto.`);
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      issues.push(`${lineLabel}: la cantidad debe ser mayor que cero.`);
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      issues.push(`${lineLabel}: el precio unitario no puede ser negativo.`);
    }

    if (
      productId &&
      Number.isFinite(quantity) &&
      quantity > 0 &&
      Number.isFinite(unitPrice) &&
      unitPrice >= 0
    ) {
      lines.push({ productId, quantity, unitPrice });
    }
  });

  return { lines, issues };
}

export function OrderEditor(props: OrderEditorProps): ReactElement {
  throw new Error('TODO(reto): OrderEditor');
}

export default OrderEditor;

// === ARCHIVO: client/src/features/orders/components/OrderDeleteAction.tsx ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useId, useRef, useState } from 'react';
import type { Order } from '../model/order';
import {
  OrderNotFoundError,
  OrderVersionConflictError,
} from '../model/order-errors';
import type { OrdersGateway } from '../ports/orders-gateway';

export interface OrderDeleteActionProps {
  readonly order: Order;
  readonly gateway: OrdersGateway;
  readonly onDeleted?: (orderId: string) => void;
  readonly onError?: (error: unknown) => void;
  readonly disabled?: boolean;
  readonly className?: string;
}

type DeleteStatus = 'idle' | 'deleting' | 'success' | 'error';

function getDeleteErrorMessage(error: unknown, orderId: string): string {
  if (error instanceof OrderNotFoundError) {
    return `No se pudo eliminar la orden ${orderId}: la orden no existe o ya fue eliminada. Recarga el listado.`;
  }

  if (error instanceof OrderVersionConflictError) {
    const detail = error.message.trim();
    return `No se pudo eliminar la orden ${orderId} por un conflicto de versión. ${detail} Recarga el listado antes de reintentar.`;
  }

  if (error instanceof Error && error.message.trim()) {
    return `No se pudo eliminar la orden ${orderId}. ${error.message}`;
  }

  return `No se pudo eliminar la orden ${orderId}. Intenta nuevamente.`;
}

export function OrderDeleteAction({
  order,
  gateway,
  onDeleted,
  onError,
  disabled = false,
  className,
}: OrderDeleteActionProps): JSX.Element {
  throw new Error('TODO(reto): OrderDeleteAction');
}

export default OrderDeleteAction;

// === ARCHIVO: client/src/features/orders/ports/orders-gateway.context.ts ===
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

// === ARCHIVO: client/src/features/orders/components/OrdersTable.tsx ===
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

// === ARCHIVO: client/src/features/orders/components/OrderSearchFilters.tsx ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { OrderSearchCriteria } from '../model/order';
import { OrderCreateForm } from './OrderCreateForm';
import { OrderDeleteAction } from './OrderDeleteAction';

export interface OrderSearchFiltersProps {
  readonly criteria?: OrderSearchCriteria;
  readonly value?: OrderSearchCriteria;
  readonly initialCriteria?: OrderSearchCriteria;
  readonly customerId?: string;
  readonly defaultCustomerId?: string;
  readonly isLoading?: boolean;
  readonly isSearching?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly submitLabel?: string;
  readonly onChange?: (criteria: OrderSearchCriteria) => void;
  readonly onCriteriaChange?: (criteria: OrderSearchCriteria) => void;
  readonly onFiltersChange?: (criteria: OrderSearchCriteria) => void;
  readonly onSearch?: (criteria: OrderSearchCriteria) => void;
  readonly onSubmit?: (criteria: OrderSearchCriteria) => void;
  readonly onApply?: (criteria: OrderSearchCriteria) => void;
  readonly onReset?: (criteria: OrderSearchCriteria) => void;
}

const DEFAULT_PAGE_SIZE = 20;
const MIN_PAGE_SIZE = 1;
const MAX_PAGE_SIZE = 100;

function toLimitInput(limit: number | undefined): string {
  return typeof limit === 'number' && Number.isFinite(limit)
    ? String(limit)
    : String(DEFAULT_PAGE_SIZE);
}

function buildCriteria(
  customerId: string,
  from: string,
  to: string,
  limitValue: string,
): OrderSearchCriteria {
  const normalizedFrom = from.trim();
  const normalizedTo = to.trim();
  const parsedLimit = Number(limitValue);
  const hasValidLimit =
    limitValue.trim().length > 0 &&
    Number.isInteger(parsedLimit) &&
    parsedLimit >= MIN_PAGE_SIZE &&
    parsedLimit <= MAX_PAGE_SIZE;

  return {
    customerId: customerId.trim(),
    ...(normalizedFrom ? { from: normalizedFrom } : {}),
    ...(normalizedTo ? { to: normalizedTo } : {}),
    ...(hasValidLimit ? { limit: parsedLimit } : {}),
  };
}

function validateFilters(
  customerId: string,
  from: string,
  to: string,
  limitValue: string,
): string | null {
  if (!customerId.trim()) {
    return 'Ingresa el identificador del cliente para buscar sus órdenes.';
  }

  if (from && to && from > to) {
    return 'La fecha inicial no puede ser posterior a la fecha final.';
  }

  if (limitValue.trim()) {
    const parsedLimit = Number(limitValue);
    if (
      !Number.isInteger(parsedLimit) ||
      parsedLimit < MIN_PAGE_SIZE ||
      parsedLimit > MAX_PAGE_SIZE
    ) {
      return `El tamaño de página debe ser un entero entre ${MIN_PAGE_SIZE} y ${MAX_PAGE_SIZE}.`;
    }
  }

  return null;
}

/**
 * Filtros de búsqueda de órdenes. Emite criterios listos para la página;
 * no realiza peticiones HTTP por sí mismo.
 */
export function OrderSearchFilters({
  criteria,
  value,
  initialCriteria,
  customerId: customerIdProp,
  defaultCustomerId = '',
  isLoading,
  isSearching,
  disabled = false,
  className,
  submitLabel = 'Buscar órdenes',
  onChange,
  onCriteriaChange,
  onFiltersChange,
  onSearch,
  onSubmit,
  onApply,
  onReset,
}: OrderSearchFiltersProps): import('react').JSX.Element | null {
  throw new Error('TODO(reto): OrderSearchFilters');
}

export default OrderSearchFilters;

// === ARCHIVO: client/src/features/orders/hooks/useOrdersSearch.ts ===
import { useMemo } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type {
  Order,
  OrderPage,
  OrderSearchCriteria,
} from '../model/order';
import type { OrdersGateway } from '../ports/orders-gateway';

export const ORDERS_QUERY_ROOT = ['orders'] as const;

/**
 * Normaliza los criterios antes de enviarlos al gateway o usarlos como clave
 * de caché. Así dos búsquedas equivalentes comparten la misma consulta.
 */
export function normalizeOrderSearchCriteria(
  criteria: OrderSearchCriteria,
): OrderSearchCriteria {
  const source = criteria ?? { customerId: '' };
  const normalized: OrderSearchCriteria = {
    customerId:
      typeof source.customerId === 'string' ? source.customerId.trim() : '',
  };

  if (typeof source.from === 'string' && source.from.trim()) {
    normalized.from = source.from.trim();
  }

  if (typeof source.to === 'string' && source.to.trim()) {
    normalized.to = source.to.trim();
  }

  if (
    typeof source.limit === 'number' &&
    Number.isFinite(source.limit) &&
    source.limit > 0
  ) {
    normalized.limit = Math.min(100, Math.max(1, Math.floor(source.limit)));
  }

  if (typeof source.cursor === 'string' && source.cursor.trim()) {
    normalized.cursor = source.cursor.trim();
  }

  return normalized;
}

export const ordersQueryKeys = {
  all: ORDERS_QUERY_ROOT,
  lists: () => [...ORDERS_QUERY_ROOT, 'list'] as const,
  search: (criteria: OrderSearchCriteria) =>
    [
      ...ORDERS_QUERY_ROOT,
      'list',
      normalizeOrderSearchCriteria(criteria),
    ] as const,
  details: () => [...ORDERS_QUERY_ROOT, 'detail'] as const,
  detail: (orderId: string) =>
    [...ORDERS_QUERY_ROOT, 'detail', orderId] as const,
};

export interface UseOrdersSearchOptions {
  readonly gateway: OrdersGateway;
  readonly enabled?: boolean;
  /** Número de reintentos adicionales. Como máximo se permiten cinco. */
  readonly retry?: number | false;
  readonly staleTime?: number;
}

export interface OrdersSearchResult {
  readonly query: ReturnType<typeof useQuery<OrderPage, unknown>>;
  readonly gateway: OrdersGateway;
  readonly criteria: OrderSearchCriteria;
  readonly data: OrderPage | undefined;
  readonly page: OrderPage | undefined;
  readonly orders: Order[];
  readonly error: unknown;
  readonly nextCursor: string | undefined;
  readonly nextPageCriteria: OrderSearchCriteria | null;
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
  readonly isEnabled: boolean;
  readonly isLoading: boolean;
  readonly isPending: boolean;
  readonly isFetching: boolean;
  readonly isPlaceholderData: boolean;
  readonly isError: boolean;
  readonly isEmpty: boolean;
  readonly refetch: ReturnType<
    typeof useQuery<OrderPage, unknown>
  >['refetch'];
}

function normalizeRetryLimit(value: number): number {
  if (!Number.isFinite(value)) {
    return 2;
  }

  return Math.min(5, Math.max(0, Math.floor(value)));
}

function readHttpStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }

  const candidate = error as {
    status?: unknown;
    statusCode?: unknown;
    response?: { status?: unknown };
  };

  const values = [
    candidate.status,
    candidate.statusCode,
    candidate.response?.status,
  ];

  for (const value of values) {
    if (
      typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= 100 &&
      value <= 599
    ) {
      return value;
    }
  }

  return undefined;
}

function hasRetryableFlag(error: unknown): boolean | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }

  const retryable = (error as { retryable?: unknown }).retryable;
  return typeof retryable === 'boolean' ? retryable : undefined;
}

/**
 * Los errores de validación, autorización o concurrencia no mejoran al
 * reintentarse. Los fallos de red, timeouts, 429 y errores de servidor sí
 * pueden reintentarse, siempre con un límite explícito.
 */
export function shouldRetryOrdersQuery(
  failureCount: number,
  error: unknown,
  retryLimit: number,
): boolean {
  if (failureCount > retryLimit) {
    return false;
  }

  const retryable = hasRetryableFlag(error);
  if (retryable !== undefined) {
    return retryable;
  }

  const status = readHttpStatus(error);
  if (status === undefined) {
    return true;
  }

  return status === 408 || status === 429 || status >= 500;
}

export function useOrdersSearch(
  criteria: OrderSearchCriteria,
  options: UseOrdersSearchOptions,
): OrdersSearchResult {
  const normalizedCriteria = useMemo(
    () => normalizeOrderSearchCriteria(criteria),
    [
      criteria.customerId,
      criteria.from,
      criteria.to,
      criteria.limit,
      criteria.cursor,
    ],
  );

  const retryLimit =
    options.retry === false
      ? 0
      : normalizeRetryLimit(options.retry ?? 2);

  const isEnabled =
    (options.enabled ?? true) &&
    normalizedCriteria.customerId.length > 0;

  const query = useQuery<OrderPage, unknown>({
    queryKey: ordersQueryKeys.search(normalizedCriteria),
    queryFn: () => options.gateway.listOrders(normalizedCriteria),
    enabled: isEnabled,
    retry: (failureCount, error) =>
      shouldRetryOrdersQuery(failureCount, error, retryLimit),
    staleTime: options.staleTime ?? 15_000,
    placeholderData: keepPreviousData,
  });

  const nextCursor = query.data?.nextCursor;
  const hasNextPage = Boolean(
    query.data?.hasMore &&
      typeof nextCursor === 'string' &&
      nextCursor.length > 0,
  );

  const nextPageCriteria: OrderSearchCriteria | null =
    hasNextPage && nextCursor
      ? { ...normalizedCriteria, cursor: nextCursor }
      : null;

  return {
    query,
    gateway: options.gateway,
    criteria: normalizedCriteria,
    data: query.data,
    page: query.data,
    orders: query.data?.items ?? [],
    error: query.error,
    nextCursor,
    nextPageCriteria,
    hasNextPage,
    hasPreviousPage: Boolean(normalizedCriteria.cursor),
    isEnabled,
    isLoading: query.isLoading,
    isPending: query.isPending,
    isFetching: query.isFetching,
    isPlaceholderData: query.isPlaceholderData,
    isError: query.isError,
    isEmpty: isEnabled && !query.isLoading && (query.data?.items.length ?? 0) === 0,
    refetch: query.refetch,
  };
}

export default useOrdersSearch;

// === ARCHIVO: client/src/features/orders/pages/OrdersPage.tsx ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { useState } from 'react';
import type { ComponentType } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';

import { OrderCreateForm } from '../components/OrderCreateForm';
import { OrderSearchFilters } from '../components/OrderSearchFilters';
import { OrdersTable } from '../components/OrdersTable';
import type { Order, OrderPage, OrderSearchCriteria } from '../model/order';
import type { OrdersGateway } from '../ports/orders-gateway';
import { useOrdersGateway } from '../ports/orders-gateway.context';
import {
  normalizeOrderSearchCriteria,
  ordersQueryKeys,
  useOrdersSearch,
} from '../hooks/useOrdersSearch';

const DEFAULT_LIST_PATH = '/orders';

export interface OrdersPageProps {
  readonly gateway?: OrdersGateway;
  readonly ordersGateway?: OrdersGateway;
  readonly initialCriteria?: OrderSearchCriteria;
  readonly initialCustomerId?: string;
  readonly customerId?: string;
  readonly listPath?: string;
  readonly className?: string;
}

interface OrderSearchFiltersAdapterProps {
  readonly criteria?: OrderSearchCriteria;
  readonly value?: OrderSearchCriteria;
  readonly initialCriteria?: OrderSearchCriteria;
  readonly isLoading?: boolean;
  readonly isSearching?: boolean;
  readonly onSearch?: (criteria?: OrderSearchCriteria) => void;
  readonly onSubmit?: (criteria?: OrderSearchCriteria) => void;
  readonly onApply?: (criteria?: OrderSearchCriteria) => void;
  readonly onCriteriaChange?: (criteria: OrderSearchCriteria) => void;
  readonly onChange?: (criteria: OrderSearchCriteria) => void;
}

interface OrdersTableAdapterProps {
  readonly orders: Order[];
  readonly items: Order[];
  readonly orderPage?: OrderPage;
  readonly criteria: OrderSearchCriteria;
  readonly gateway: OrdersGateway;
  readonly ordersGateway: OrdersGateway;
  readonly isLoading: boolean;
  readonly loading: boolean;
  readonly isFetching: boolean;
  readonly error: string | null;
  readonly errorMessage: string | null;
  readonly emptyMessage: string;
  readonly onRetry: () => void;
  readonly onRefresh: () => void;
  readonly onEdit: (order: Order | string) => void;
  readonly onEditOrder: (order: Order | string) => void;
  readonly onDeleted: (order: Order | string) => void;
  readonly onOrderDeleted: (order: Order | string) => void;
  readonly onDeleteSuccess: (order: Order | string) => void;
}

// La página es el contenedor: los componentes visuales se integran mediante
// el contrato que necesitan para coordinar búsqueda, tabla y acciones.
const SearchFilters =
  OrderSearchFilters as unknown as ComponentType<OrderSearchFiltersAdapterProps>;

const OrdersTableComponent =
  OrdersTable as unknown as ComponentType<OrdersTableAdapterProps>;

function isOrderSearchCriteria(value: unknown): value is OrderSearchCriteria {
  return typeof value === 'object' && value !== null && 'customerId' in value;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return 'No fue posible consultar las órdenes. Intenta nuevamente.';
}

function resolveOrderId(value: Order | string): string {
  return typeof value === 'string' ? value : value.orderId;
}

function createInitialCriteria(props: OrdersPageProps): OrderSearchCriteria {
  return normalizeOrderSearchCriteria({
    customerId:
      props.initialCriteria?.customerId ??
      props.initialCustomerId ??
      props.customerId ??
      '',
    from: props.initialCriteria?.from,
    to: props.initialCriteria?.to,
    limit: props.initialCriteria?.limit,
  });
}

export function OrdersPage(props: OrdersPageProps): import('react').JSX.Element | null {
  throw new Error('TODO(reto): OrdersPage');
}

export default OrdersPage;

// === ARCHIVO: client/src/features/orders/pages/OrderEditPage.tsx ===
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

// === ARCHIVO: client/src/app/App.tsx ===
import type { ComponentType, ReactNode } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
} from 'react-router-dom';

import * as OrderEditPageModule from '../features/orders/pages/OrderEditPage';
import * as OrdersPageModule from '../features/orders/pages/OrdersPage';

/**
 * Resuelve las páginas tanto si se publican con exportación nombrada como
 * predeterminada. Así el enrutador conserva un único punto de composición sin
 * acoplarse al detalle de exportación de cada feature.
 */
function resolvePage(
  moduleExports: object,
  exportName: string,
): ComponentType {
  const exportsRecord = moduleExports as Record<string, unknown>;
  const candidate = exportsRecord[exportName] ?? exportsRecord.default;

  if (
    candidate !== null &&
    (typeof candidate === 'function' || typeof candidate === 'object')
  ) {
    return candidate as ComponentType;
  }

  return function UnavailablePage() {
    return (
      <section className="route-state route-state--error" role="alert">
        <p className="route-state__eyebrow">Navegación no disponible</p>
        <h1>No fue posible cargar la página solicitada</h1>
        <p>
          La ruta está registrada, pero el módulo {exportName} no expone un
          componente React válido. Revisa la compilación antes de continuar.
        </p>
        <Link className="button button--primary" to="/orders">
          Volver al listado
        </Link>
      </section>
    );
  };
}

const OrdersPage = resolvePage(OrdersPageModule, 'OrdersPage');
const OrderEditPage = resolvePage(OrderEditPageModule, 'OrderEditPage');

function navigationClassName(isActive: boolean): string {
  return `app-nav__link${isActive ? ' app-nav__link--active' : ''}`;
}

function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenido-principal">
        Saltar al contenido principal
      </a>

      <header className="app-header">
        <div className="app-header__content">
          <Link
            className="app-brand"
            to="/orders"
            aria-label="Ir al listado de órdenes"
          >
            <span className="app-brand__mark" aria-hidden="true">
              O
            </span>
            <span className="app-brand__text">
              <strong>Order Desk</strong>
              <small>Consola de operaciones</small>
            </span>
          </Link>

          <nav className="app-nav" aria-label="Navegación principal">
            <NavLink
              to="/orders"
              end
              className={({ isActive }) => navigationClassName(isActive)}
            >
              Órdenes
            </NavLink>
            <NavLink
              to="/orders/new"
              className={({ isActive }) => navigationClassName(isActive)}
            >
              Nueva orden
            </NavLink>
          </nav>
        </div>
      </header>

      <main
        id="contenido-principal"
        className="app-main"
        tabIndex={-1}
      >
        {children}
      </main>
    </div>
  );
}

function NotFoundPage() {
  return (
    <section
      className="route-state"
      aria-labelledby="not-found-title"
    >
      <p className="route-state__eyebrow">Error 404</p>
      <h1 id="not-found-title">La ruta solicitada no existe</h1>
      <p>
        Comprueba la dirección o regresa al listado para consultar las órdenes
        disponibles.
      </p>
      <div className="route-state__actions">
        <Link className="button button--primary" to="/orders">
          Ver órdenes
        </Link>
        <Link className="button button--secondary" to="/orders/new">
          Crear una orden
        </Link>
      </div>
    </section>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/orders" replace />}
          />

          <Route path="/orders" element={<OrdersPage />} />
          <Route
            path="/orders/new"
            element={<OrdersPage key="create-order" />}
          />
          <Route
            path="/orders/create"
            element={<Navigate to="/orders/new" replace />}
          />

          <Route
            path="/orders/:orderId/edit"
            element={<OrderEditPage />}
          />
          <Route
            path="/orders/:orderId"
            element={<OrderEditPage />}
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;

// === ARCHIVO: client/src/features/orders/adapters/order-api.types.ts ===
/**
 * Contratos HTTP pactados con la API de ordenes.
 *
 * Estos DTO representan exactamente el JSON transportado por la red. No deben
 * reutilizarse como modelos de UI: la conversion vive en order-api.mapper.
 */

export interface OrderLineInput {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderLineResponse {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateOrderRequest {
  customerId: string;
  lines: OrderLineInput[];
  currency: string;
}

export interface UpdateOrderRequest {
  version: number;
  status?: string;
  lines?: OrderLineInput[];
  currency?: string;
}

export interface ListOrdersQuery {
  customerId: string;
  from?: string;
  to?: string;
  limit?: number;
  cursor?: string;
}

export interface OrderResponse {
  orderId: string;
  customerId: string;
  lines: OrderLineResponse[];
  totalAmount: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPageResponse {
  items: OrderResponse[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface DeleteOrderResponse {
  orderId: string;
  deleted: boolean;
}

/** Forma generica de error devuelta por la API para 400, 404 y 409. */
export interface OrderApiErrorResponse {
  code?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
  errors?: Record<string, string> | ReadonlyArray<unknown>;
  currentVersion?: number;
  orderId?: string;
}

// === ARCHIVO: client/src/features/orders/adapters/order-api.mapper.ts ===
import type {
  CreateOrderInput,
  DeleteOrderResult,
  Order,
  OrderLineInput,
  OrderLineResponse,
  OrderPage,
  OrderSearchCriteria,
  UpdateOrderInput,
} from '../model/order';
import type {
  CreateOrderRequest,
  DeleteOrderResponse,
  ListOrdersQuery,
  OrderPageResponse,
  OrderResponse,
  UpdateOrderRequest,
} from './order-api.types';

function normalizeText(value: string): string {
  return value.trim();
}

function normalizeCurrency(value: string): string {
  return value.trim().toUpperCase();
}

function normalizeAmount(value: number): number {
  return Number.isFinite(value) ? Math.round((value + Number.EPSILON) * 100) / 100 : 0;
}

function normalizeQuantity(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function toOrderLineResponse(line: OrderLineInput | OrderLineResponse): OrderLineResponse {
  return {
    productId: normalizeText(line.productId),
    quantity: normalizeQuantity(line.quantity),
    unitPrice: normalizeAmount(line.unitPrice),
  };
}

export function toOrderLineInput(line: OrderLineInput): OrderLineInput {
  return {
    productId: normalizeText(line.productId),
    quantity: normalizeQuantity(line.quantity),
    unitPrice: normalizeAmount(line.unitPrice),
  };
}

export function toCreateOrderRequest(input: CreateOrderInput): CreateOrderRequest {
  return {
    customerId: normalizeText(input.customerId),
    currency: normalizeCurrency(input.currency),
    lines: input.lines.map(toOrderLineInput),
  };
}

export function toUpdateOrderRequest(input: UpdateOrderInput): UpdateOrderRequest {
  const request: UpdateOrderRequest = {
    version: input.version,
  };

  if (input.status !== undefined) {
    request.status = normalizeText(input.status).toUpperCase();
  }
  if (input.currency !== undefined) {
    request.currency = normalizeCurrency(input.currency);
  }
  if (input.lines !== undefined) {
    request.lines = input.lines.map(toOrderLineInput);
  }

  return request;
}

export function toListOrdersQuery(criteria: OrderSearchCriteria): ListOrdersQuery {
  const query: ListOrdersQuery = {
    customerId: normalizeText(criteria.customerId),
  };

  if (criteria.from !== undefined && criteria.from.trim()) {
    query.from = criteria.from;
  }
  if (criteria.to !== undefined && criteria.to.trim()) {
    query.to = criteria.to;
  }
  if (criteria.limit !== undefined && Number.isFinite(criteria.limit)) {
    query.limit = Math.max(1, Math.floor(criteria.limit));
  }
  if (criteria.cursor !== undefined && criteria.cursor.trim()) {
    query.cursor = criteria.cursor;
  }

  return query;
}

export function toOrder(response: OrderResponse): Order {
  return {
    orderId: response.orderId,
    customerId: response.customerId,
    lines: Array.isArray(response.lines)
      ? response.lines.map(toOrderLineResponse)
      : [],
    totalAmount: normalizeAmount(response.totalAmount),
    currency: normalizeCurrency(response.currency),
    status: response.status,
    version: response.version,
    createdAt: response.createdAt,
    updatedAt: response.updatedAt,
  };
}

export function toOrderPage(response: OrderPageResponse): OrderPage {
  const page: OrderPage = {
    items: Array.isArray(response.items) ? response.items.map(toOrder) : [],
    hasMore: Boolean(response.hasMore),
  };

  if (response.nextCursor !== undefined && response.nextCursor !== null) {
    page.nextCursor = response.nextCursor;
  }

  return page;
}

export function toDeleteOrderResult(response: DeleteOrderResponse): DeleteOrderResult {
  return {
    orderId: response.orderId,
    deleted: Boolean(response.deleted),
  };
}

// === ARCHIVO: client/src/features/orders/adapters/orders-gateway.http.ts ===
import type { HttpClient } from '../../../shared/http/http-client';
import { ApiError } from '../../../shared/http/api-error';
import type {
  CreateOrderInput,
  DeleteOrderResult,
  Order,
  OrderLineInput,
  OrderLineResponse,
  OrderPage,
  OrderSearchCriteria,
  UpdateOrderInput,
} from '../model/order';
import {
  OrderError,
  OrderNotFoundError,
  OrdersGatewayError,
  OrderValidationError,
  OrderVersionConflictError,
} from '../model/order-errors';
import type { OrdersGateway } from '../ports/orders-gateway';
import type {
  CreateOrderRequest,
  DeleteOrderResponse,
  OrderPageResponse,
  OrderResponse,
  UpdateOrderRequest,
} from './order-api.types';

const ORDERS_RESOURCE_PATH = '/orders';
const DEFAULT_API_BASE_URL = 'http://localhost:3000';
const DEFAULT_TIMEOUT_MS = 15000;

type GatewayHttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface GatewayRequest {
  readonly path: string;
  readonly method: GatewayHttpMethod;
  readonly query?: Record<string, string>;
  readonly body?: unknown;
  readonly signal?: AbortSignal;
}

/**
 * Forma estructural mínima que necesita el adaptador. Se detecta en tiempo de
 * ejecución para aprovechar el cliente HTTP compartido cuando está disponible,
 * sin acoplar el adaptador a métodos concretos que puedan no existir.
 */
interface RequestCapableHttpClient {
  request<TResponse>(request: GatewayRequest): Promise<TResponse>;
}

function isRequestCapable(value: unknown): value is RequestCapableHttpClient {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (
    typeof (value as { request?: unknown }).request === 'function'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readEnvironment(): Record<string, unknown> {
  try {
    const meta = import.meta as ImportMeta & {
      env?: Record<string, unknown>;
    };
    return meta.env ?? {};
  } catch {
    return {};
  }
}

function resolveApiBaseUrl(): string {
  const environment = readEnvironment();
  const configured =
    typeof environment.VITE_API_BASE_URL === 'string'
      ? environment.VITE_API_BASE_URL.trim()
      : '';
  const candidate = configured || DEFAULT_API_BASE_URL;
  const normalized = candidate.replace(/\/+$/, '');

  if (
    /^https?:\/\//i.test(normalized) ||
    normalized.startsWith('/')
  ) {
    return normalized;
  }

  return DEFAULT_API_BASE_URL;
}

function resolveTimeoutMs(): number {
  const environment = readEnvironment();
  const raw = environment.VITE_API_TIMEOUT_MS;
  const parsed =
    typeof raw === 'string' || typeof raw === 'number'
      ? Number(raw)
      : Number.NaN;

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_TIMEOUT_MS;
  }

  return Math.max(1, Math.floor(parsed));
}

function buildRequestUrl(
  path: string,
  query?: Record<string, string>,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${resolveApiBaseUrl()}${normalizedPath}`;

  if (!query) {
    return url;
  }

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value.trim().length > 0) {
      searchParams.append(key, value);
    }
  }

  const serialized = searchParams.toString();
  return serialized ? `${url}?${serialized}` : url;
}

function looksLikeJson(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }

  const firstCharacter = trimmed.charAt(0);
  return firstCharacter === '{' || firstCharacter === '[';
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return undefined;
  }

  const text = await response.text();
  if (!text.trim()) {
    return undefined;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.toLowerCase().includes('json') || looksLikeJson(text)) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  return text;
}

function readErrorMessage(body: unknown): string | undefined {
  if (typeof body === 'string' && body.trim()) {
    return body.trim();
  }

  if (!isRecord(body)) {
    return undefined;
  }

  const candidates = [body.message, body.detail, body.title, body.error];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  return undefined;
}

function readErrorCode(body: unknown): string | undefined {
  if (!isRecord(body)) {
    return undefined;
  }

  const candidates = [body.code, body.errorCode, body.error];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate.trim();
    }
  }

  return undefined;
}

function extractFieldErrors(body: unknown): Record<string, string> {
  const fieldErrors: Record<string, string> = {};

  if (!isRecord(body)) {
    return fieldErrors;
  }

  const candidates = [body.fieldErrors, body.errors, body.details];

  for (const candidate of candidates) {
    if (isRecord(candidate)) {
      for (const [field, value] of Object.entries(candidate)) {
        if (typeof value === 'string' && value.trim()) {
          fieldErrors[field] = value.trim();
          continue;
        }

        if (Array.isArray(value)) {
          const firstMessage = value.find(
            (item): item is string =>
              typeof item === 'string' && item.trim().length > 0,
          );
          if (firstMessage) {
            fieldErrors[field] = firstMessage.trim();
          }
        }
      }
      continue;
    }

    if (Array.isArray(candidate)) {
      for (const item of candidate) {
        if (!isRecord(item)) {
          continue;
        }

        const rawField = item.field ?? item.path ?? item.name;
        const rawMessage = item.message ?? item.detail ?? item.reason;
        const field =
          typeof rawField === 'string' && rawField.trim()
            ? rawField.trim()
            : undefined;
        const message =
          typeof rawMessage === 'string' && rawMessage.trim()
            ? rawMessage.trim()
            : undefined;

        if (field && message) {
          fieldErrors[field] = message;
        }
      }
    }
  }

  return fieldErrors;
}

function readCurrentVersion(body: unknown): number | undefined {
  if (!isRecord(body)) {
    return undefined;
  }

  const nestedOrder = isRecord(body.order) ? body.order : undefined;
  const nestedDetails = isRecord(body.details) ? body.details : undefined;
  const candidates = [
    body.currentVersion,
    body.version,
    nestedOrder?.version,
    nestedDetails?.currentVersion,
    nestedDetails?.version,
  ];

  for (const candidate of candidates) {
    if (
      typeof candidate === 'number' &&
      Number.isFinite(candidate) &&
      candidate >= 0
    ) {
      return candidate;
    }
  }

  return undefined;
}

function toFiniteNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function invalidResponseError(): OrdersGatewayError {
  return new OrdersGatewayError(
    'El servicio de órdenes devolvió una respuesta con un formato inesperado.',
    { code: 'INVALID_RESPONSE', retryable: false },
  );
}

function createTransportError(
  error: unknown,
  method: GatewayHttpMethod,
  url: string,
): OrdersGatewayError {
  if (error instanceof Error && error.name === 'AbortError') {
    return new OrdersGatewayError(
      'La solicitud al servicio de órdenes superó el tiempo de espera. Intenta nuevamente.',
      { code: 'TIMEOUT', retryable: true, cause: error },
    );
  }

  return new OrdersGatewayError(
    `No fue posible comunicarse con el servicio de órdenes (${method} ${url}).`,
    { code: 'NETWORK_ERROR', retryable: true, cause: error },
  );
}

function translateHttpError(
  status: number,
  body: unknown,
  url: string,
  orderId?: string,
): OrderError {
  const message =
    readErrorMessage(body) ??
    `La API respondió con estado ${status} al operar la orden.`;
  const code = readErrorCode(body);
  const apiError = new ApiError(message, {
    status,
    code,
    body,
    url,
  });

  if (status === 400) {
    return new OrderValidationError(message, extractFieldErrors(body));
  }

  if (status === 404) {
    return new OrderNotFoundError(orderId, {
      status,
      code,
      cause: apiError,
    });
  }

  if (status === 409) {
    return new OrderVersionConflictError(message, {
      status,
      code,
      cause: apiError,
      currentVersion: readCurrentVersion(body),
    });
  }

  return new OrdersGatewayError(message, {
    status,
    code,
    cause: apiError,
    retryable: status >= 500,
  });
}

function normalizeGatewayError(
  error: unknown,
  orderId?: string,
): OrderError {
  if (error instanceof OrderError) {
    return error;
  }

  if (error instanceof ApiError) {
    return translateHttpError(
      error.status,
      error.body,
      error.url ?? '',
      orderId,
    );
  }

  const message =
    error instanceof Error && error.message.trim()
      ? error.message.trim()
      : 'No fue posible completar la operación con el servicio de órdenes.';

  return new OrdersGatewayError(message, { cause: error });
}

async function fetchJson<TResponse>(
  request: GatewayRequest,
  orderId?: string,
): Promise<TResponse> {
  const url = buildRequestUrl(request.path, request.query);
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    resolveTimeoutMs(),
  );
  const externalSignal = request.signal;
  const abortFromCaller = () => controller.abort();

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', abortFromCaller, {
        once: true,
      });
    }
  }

  const headers = new Headers({ Accept: 'application/json' });
  let body: string | undefined;

  if (request.body !== undefined) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(request.body);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: request.method,
      headers,
      body,
      signal: controller.signal,
    });
  } catch (error) {
    throw createTransportError(error, request.method, url);
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', abortFromCaller);
    }
  }

  const responseBody = await parseResponseBody(response);

  if (!response.ok) {
    throw translateHttpError(
      response.status,
      responseBody,
      url,
      orderId,
    );
  }

  return responseBody as TResponse;
}

function toOrderLineInput(line: OrderLineInput): OrderLineInput {
  return {
    productId: line.productId.trim(),
    quantity: toFiniteNumber(line.quantity),
    unitPrice: toFiniteNumber(line.unitPrice),
  };
}

function toOrderLineResponse(line: OrderLineResponse): OrderLineResponse {
  return {
    productId:
      typeof line.productId === 'string' ? line.productId : '',
    quantity: toFiniteNumber(line.quantity),
    unitPrice: toFiniteNumber(line.unitPrice),
  };
}

function toOrder(response: OrderResponse): Order {
  if (!isRecord(response) || typeof response.orderId !== 'string') {
    throw invalidResponseError();
  }

  const lines = Array.isArray(response.lines)
    ? response.lines.map((line) => toOrderLineResponse(line))
    : [];

  return {
    orderId: response.orderId,
    customerId:
      typeof response.customerId === 'string' ? response.customerId : '',
    lines,
    totalAmount: toFiniteNumber(response.totalAmount),
    currency:
      typeof response.currency === 'string' ? response.currency : '',
    status: typeof response.status === 'string' ? response.status : '',
    version: toFiniteNumber(response.version),
    createdAt:
      typeof response.createdAt === 'string' ? response.createdAt : '',
    updatedAt:
      typeof response.updatedAt === 'string' ? response.updatedAt : '',
  };
}

function toOrderPage(response: OrderPageResponse): OrderPage {
  if (!isRecord(response) || !Array.isArray(response.items)) {
    throw invalidResponseError();
  }

  const page: OrderPage = {
    items: response.items.map((item) => toOrder(item)),
    hasMore: response.hasMore === true,
  };

  if (
    typeof response.nextCursor === 'string' &&
    response.nextCursor.trim()
  ) {
    page.nextCursor = response.nextCursor;
  }

  return page;
}

function toDeleteOrderResult(
  response: DeleteOrderResponse,
  requestedOrderId: string,
): DeleteOrderResult {
  if (!isRecord(response)) {
    throw invalidResponseError();
  }

  return {
    orderId:
      typeof response.orderId === 'string' && response.orderId.trim()
        ? response.orderId
        : requestedOrderId,
    deleted: response.deleted === true,
  };
}

function buildOrdersQuery(
  criteria: OrderSearchCriteria,
): Record<string, string> {
  const query: Record<string, string> = {
    customerId: criteria.customerId.trim(),
  };

  if (criteria.from !== undefined && criteria.from.trim()) {
    query.from = criteria.from.trim();
  }

  if (criteria.to !== undefined && criteria.to.trim()) {
    query.to = criteria.to.trim();
  }

  if (
    criteria.limit !== undefined &&
    Number.isFinite(criteria.limit) &&
    criteria.limit > 0
  ) {
    query.limit = String(Math.floor(criteria.limit));
  }

  if (criteria.cursor !== undefined && criteria.cursor.trim()) {
    query.cursor = criteria.cursor.trim();
  }

  return query;
}

function requireOrderId(orderId: string): string {
  const normalized = orderId.trim();

  if (!normalized) {
    throw new OrderValidationError(
      'Indica el identificador de la orden para continuar.',
      { orderId: 'El identificador de la orden es obligatorio.' },
    );
  }

  return normalized;
}

function requireVersion(version: number): number {
  if (!Number.isInteger(version) || version <= 0) {
    throw new OrderValidationError(
      'La versión de la orden no es válida. Recarga la orden antes de guardar.',
      { version: 'La versión debe ser un entero positivo.' },
    );
  }

  return version;
}

function orderPath(orderId: string): string {
  return `${ORDERS_RESOURCE_PATH}/${encodeURIComponent(orderId)}`;
}

export class HttpOrdersGateway implements OrdersGateway {
  private readonly requestExecutor?: RequestCapableHttpClient;

  constructor(private readonly httpClient: HttpClient) {
    this.requestExecutor = isRequestCapable(httpClient)
      ? httpClient
      : undefined;
  }

  private async executeRequest<TResponse>(
    request: GatewayRequest,
    orderId?: string,
  ): Promise<TResponse> {
    if (this.requestExecutor) {
      return this.requestExecutor.request<TResponse>(request);
    }

    return fetchJson<TResponse>(request, orderId);
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const customerId = input.customerId.trim();

    if (!customerId) {
      throw new OrderValidationError(
        'Indica el cliente de la orden antes de continuar.',
        { customerId: 'El cliente es obligatorio.' },
      );
    }

    const request: CreateOrderRequest = {
      customerId,
      currency: input.currency.trim().toUpperCase(),
      lines: input.lines.map((line) => toOrderLineInput(line)),
    };

    try {
      const response = await this.executeRequest<OrderResponse>({
        path: ORDERS_RESOURCE_PATH,
        method: 'POST',
        body: request,
      });
      return toOrder(response);
    } catch (error) {
      throw normalizeGatewayError(error);
    }
  }

  async listOrders(criteria: OrderSearchCriteria): Promise<OrderPage> {
    const customerId = criteria.customerId.trim();

    if (!customerId) {
      throw new OrderValidationError(
        'Indica el cliente para consultar sus órdenes.',
        { customerId: 'El cliente es obligatorio para consultar órdenes.' },
      );
    }

    try {
      const response = await this.executeRequest<OrderPageResponse>({
        path: ORDERS_RESOURCE_PATH,
        method: 'GET',
        query: buildOrdersQuery(criteria),
      });
      return toOrderPage(response);
    } catch (error) {
      throw normalizeGatewayError(error);
    }
  }

  async getOrder(orderId: string): Promise<Order> {
    const normalizedOrderId = requireOrderId(orderId);

    try {
      const response = await this.executeRequest<OrderResponse>(
        {
          path: orderPath(normalizedOrderId),
          method: 'GET',
        },
        normalizedOrderId,
      );
      return toOrder(response);
    } catch (error) {
      throw normalizeGatewayError(error, normalizedOrderId);
    }
  }

  async updateOrder(
    orderId: string,
    input: UpdateOrderInput,
  ): Promise<Order> {
    const normalizedOrderId = requireOrderId(orderId);
    const request: UpdateOrderRequest = {
      version: requireVersion(input.version),
    };

    if (input.status !== undefined) {
      request.status = input.status;
    }

    if (input.lines !== undefined) {
      request.lines = input.lines.map((line) => toOrderLineInput(line));
    }

    if (input.currency !== undefined) {
      request.currency = input.currency.trim().toUpperCase();
    }

    try {
      const response = await this.executeRequest<OrderResponse>(
        {
          path: orderPath(normalizedOrderId),
          method: 'PUT',
          body: request,
        },
        normalizedOrderId,
      );
      return toOrder(response);
    } catch (error) {
      throw normalizeGatewayError(error, normalizedOrderId);
    }
  }

  async deleteOrder(orderId: string): Promise<DeleteOrderResult> {
    const normalizedOrderId = requireOrderId(orderId);

    try {
      const response = await this.executeRequest<DeleteOrderResponse>(
        {
          path: orderPath(normalizedOrderId),
          method: 'DELETE',
        },
        normalizedOrderId,
      );
      return toDeleteOrderResult(response, normalizedOrderId);
    } catch (error) {
      throw normalizeGatewayError(error, normalizedOrderId);
    }
  }
}

export function createHttpOrdersGateway(
  httpClient: HttpClient,
): OrdersGateway {
  return new HttpOrdersGateway(httpClient);
}

export function createOrdersGateway(
  httpClient: HttpClient,
): OrdersGateway {
  return new HttpOrdersGateway(httpClient);
}

export default HttpOrdersGateway;

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/variables.tf ===
variable "project_name" {
  description = "Nombre corto del proyecto. Se usa en las etiquetas y como prefijo de los recursos que no tienen un nombre explícito."
  type        = string
  default     = "orders-crud"
  nullable    = false

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{2,23}$", var.project_name))
    error_message = "project_name debe comenzar por una letra minúscula y contener entre 3 y 24 letras, números o guiones."
  }
}

variable "environment" {
  description = "Entorno de despliegue, por ejemplo local, dev, qa, staging o prod. Forma parte de las etiquetas comunes."
  type        = string
  default     = "local"
  nullable    = false

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,15}$", var.environment))
    error_message = "environment debe ser un identificador corto en minúsculas, sin espacios ni caracteres especiales."
  }
}

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes. Debe ser único dentro de la cuenta y región de AWS."
  type        = string
  default     = "orders"
  nullable    = false

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]{3,255}$", var.table_name))
    error_message = "table_name debe tener entre 3 y 255 caracteres y usar únicamente letras, números, puntos, guiones o guiones bajos."
  }
}

variable "billing_mode" {
  description = "Modo de facturación de la tabla. El reto utiliza capacidad bajo demanda para evitar aprovisionamiento innecesario."
  type        = string
  default     = "PAY_PER_REQUEST"
  nullable    = false

  validation {
    condition     = var.billing_mode == "PAY_PER_REQUEST"
    error_message = "billing_mode debe ser PAY_PER_REQUEST para mantener el costo proporcional al uso real."
  }
}

variable "gsi_name" {
  description = "Nombre del índice secundario global que permite consultar órdenes por cliente y fecha de creación."
  type        = string
  default     = "customerId-createdAt-index"
  nullable    = false

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]{3,255}$", var.gsi_name))
    error_message = "gsi_name debe cumplir las reglas de nombres de índices de DynamoDB."
  }
}

variable "enable_point_in_time_recovery" {
  description = "Habilita la recuperación a un punto en el tiempo. Se recomienda activarlo en entornos compartidos y productivos."
  type        = bool
  default     = false
  nullable    = false
}

variable "deletion_protection_enabled" {
  description = "Impide eliminar accidentalmente la tabla desde AWS. Puede activarse para datos que no deban destruirse con un destroy ordinario."
  type        = bool
  default     = false
  nullable    = false
}

variable "execution_role_name" {
  description = "Nombre opcional del rol IAM de ejecución al que se adjuntará la política de acceso. No se aceptan access keys en la configuración."
  type        = string
  default     = null

  validation {
    condition = (
      var.execution_role_name == null ||
      can(regex("^[A-Za-z0-9+=,.@_-]{1,64}$", var.execution_role_name))
    )
    error_message = "execution_role_name debe ser null o un nombre de rol IAM válido, sin incluir su ARN ni su ruta."
  }
}

variable "tags" {
  description = "Etiquetas adicionales para los recursos. Las etiquetas obligatorias de proyecto, entorno y administración se agregan en el módulo."
  type        = map(string)
  default     = {}
  nullable    = false
}

// === ARCHIVO: infra/modules/orders-table/variables.tf ===
variable "project_name" {
  description = "Nombre del proyecto que origina la tabla. Se incorpora a las etiquetas para facilitar inventario y control de costos."
  type        = string
  nullable    = false

  validation {
    condition     = length(trimspace(var.project_name)) >= 3
    error_message = "project_name debe contener al menos tres caracteres útiles."
  }
}

variable "environment" {
  description = "Entorno al que pertenece la tabla, utilizado en etiquetas y en el nombre de la política IAM."
  type        = string
  nullable    = false

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,15}$", var.environment))
    error_message = "environment debe ser un identificador corto en minúsculas, sin espacios."
  }
}

variable "table_name" {
  description = "Nombre de la tabla que almacena las órdenes y actúa como destino de las operaciones CRUD."
  type        = string
  nullable    = false

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]{3,255}$", var.table_name))
    error_message = "table_name debe ser un nombre DynamoDB válido de entre 3 y 255 caracteres."
  }
}

variable "billing_mode" {
  description = "Modo de facturación. La implementación del reto es exclusivamente bajo demanda y no declara capacidad aprovisionada."
  type        = string
  default     = "PAY_PER_REQUEST"
  nullable    = false

  validation {
    condition     = var.billing_mode == "PAY_PER_REQUEST"
    error_message = "El módulo solo admite PAY_PER_REQUEST para evitar configurar capacidad de lectura y escritura innecesaria."
  }
}

variable "partition_key_name" {
  description = "Atributo que identifica de forma única cada orden. Se modela como una cadena DynamoDB."
  type        = string
  default     = "orderId"
  nullable    = false

  validation {
    condition     = length(trimspace(var.partition_key_name)) > 0
    error_message = "partition_key_name no puede estar vacío."
  }
}

variable "customer_id_attribute_name" {
  description = "Atributo de la orden que identifica al cliente y forma la clave de partición del índice de consultas."
  type        = string
  default     = "customerId"
  nullable    = false

  validation {
    condition     = length(trimspace(var.customer_id_attribute_name)) > 0
    error_message = "customer_id_attribute_name no puede estar vacío."
  }
}

variable "created_at_attribute_name" {
  description = "Atributo de ordenamiento del índice. La aplicación debe guardar fechas ISO 8601 en UTC para conservar el orden lexicográfico."
  type        = string
  default     = "createdAt"
  nullable    = false

  validation {
    condition     = length(trimspace(var.created_at_attribute_name)) > 0
    error_message = "created_at_attribute_name no puede estar vacío."
  }
}

variable "gsi_name" {
  description = "Nombre del índice secundario global que soporta búsquedas por cliente y rango de fechas sin ejecutar operaciones Scan."
  type        = string
  default     = "customerId-createdAt-index"
  nullable    = false

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]{3,255}$", var.gsi_name))
    error_message = "gsi_name debe ser un nombre de índice válido para DynamoDB."
  }
}

variable "enable_point_in_time_recovery" {
  description = "Activa copias de recuperación continua. Su valor puede diferir por entorno mediante los archivos tfvars correspondientes."
  type        = bool
  default     = false
  nullable    = false
}

variable "deletion_protection_enabled" {
  description = "Protege la tabla frente a eliminaciones accidentales. No sustituye una estrategia de copias de seguridad."
  type        = bool
  default     = false
  nullable    = false
}

variable "execution_role_name" {
  description = "Rol IAM opcional al que se adjunta la política del módulo. Si es null, la política queda disponible para asociarla desde la raíz."
  type        = string
  default     = null

  validation {
    condition = (
      var.execution_role_name == null ||
      can(regex("^[A-Za-z0-9+=,.@_-]{1,64}$", var.execution_role_name))
    )
    error_message = "execution_role_name debe ser null o un nombre de rol IAM válido."
  }
}

variable "tags" {
  description = "Etiquetas específicas del entorno. El módulo agrega las etiquetas mínimas de proyecto, entorno, recurso y herramienta de gestión."
  type        = map(string)
  default     = {}
  nullable    = false
}

// === ARCHIVO: infra/modules/orders-table/dynamodb-orders.tf ===
# La clave de partición orderId resuelve las operaciones por identificador.
# El índice por customerId y createdAt evita escaneos completos al listar
# las órdenes de un cliente ordenadas por su fecha de creación.
resource "aws_dynamodb_table" "orders" {
  name         = var.table_name
  billing_mode = var.billing_mode
  hash_key     = var.partition_key_name
  table_class  = "STANDARD"

  deletion_protection_enabled = var.deletion_protection_enabled

  attribute {
    name = var.partition_key_name
    type = "S"
  }

  attribute {
    name = var.customer_id_attribute_name
    type = "S"
  }

  # createdAt se almacena como texto ISO 8601 en UTC. Con ese formato,
  # el orden lexicográfico de DynamoDB coincide con el orden cronológico.
  attribute {
    name = var.created_at_attribute_name
    type = "S"
  }

  global_secondary_index {
    name = var.gsi_name

    key_schema {
      attribute_name = var.customer_id_attribute_name
      key_type       = "HASH"
    }

    key_schema {
      attribute_name = var.created_at_attribute_name
      key_type       = "RANGE"
    }

    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = var.enable_point_in_time_recovery
  }

  tags = merge(
    var.tags,
    {
      Name        = var.table_name
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Component   = "orders-persistence"
    }
  )

  lifecycle {
    precondition {
      condition     = var.billing_mode == "PAY_PER_REQUEST"
      error_message = "La tabla de órdenes debe mantenerse en modo de facturación bajo demanda."
    }

    precondition {
      condition     = var.partition_key_name != var.customer_id_attribute_name
      error_message = "La clave de la tabla y la clave de partición del índice deben ser atributos diferentes."
    }
  }
}

// === ARCHIVO: infra/modules/orders-table/iam-access-policy.tf ===
# El documento separa los permisos de elementos de los permisos de consulta.
# No se conceden Scan, administración de tablas ni acceso a otros recursos.
data "aws_iam_policy_document" "orders_table_access" {
  statement {
    sid    = "OrdersTableItemOperations"
    effect = "Allow"

    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
      "dynamodb:DescribeTable"
    ]

    resources = [
      aws_dynamodb_table.orders.arn
    ]
  }

  statement {
    sid    = "OrdersTableAndCustomerIndexQueries"
    effect = "Allow"

    actions = [
      "dynamodb:Query"
    ]

    resources = [
      aws_dynamodb_table.orders.arn,
      "${aws_dynamodb_table.orders.arn}/index/${var.gsi_name}"
    ]
  }
}

resource "aws_iam_policy" "orders_table_access" {
  name = "${var.project_name}-${var.environment}-orders-dynamodb-access"
  path = "/"

  description = "Permite las operaciones CRUD y las consultas por cliente sobre la tabla de órdenes del entorno ${var.environment}."
  policy      = data.aws_iam_policy_document.orders_table_access.json

  tags = merge(
    var.tags,
    {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Component   = "orders-persistence"
    }
  )
}

# La asociación es opcional para que la misma política pueda administrarse
# desde la composición raíz o adjuntarse al rol de ejecución de la aplicación.
resource "aws_iam_role_policy_attachment" "orders_table_access" {
  count = var.execution_role_name == null ? 0 : 1

  role       = var.execution_role_name
  policy_arn = aws_iam_policy.orders_table_access.arn
}

// === ARCHIVO: infra/modules/orders-table/outputs.tf ===
output "table_name" {
  description = "Nombre físico de la tabla de órdenes que debe recibir la aplicación como configuración."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "ARN de la tabla para referencias de IAM, observabilidad o composición con otros módulos."
  value       = aws_dynamodb_table.orders.arn
}

output "table_id" {
  description = "Identificador de la tabla asignado por DynamoDB."
  value       = aws_dynamodb_table.orders.id
}

output "partition_key_name" {
  description = "Nombre del atributo que identifica cada orden dentro de la tabla."
  value       = var.partition_key_name
}

output "customer_created_at_index_name" {
  description = "Nombre del índice que la aplicación debe indicar al consultar órdenes por cliente y fecha."
  value       = var.gsi_name
}

output "customer_created_at_index_arn" {
  description = "ARN del índice secundario global, útil para auditoría y para políticas administradas externamente."
  value       = "${aws_dynamodb_table.orders.arn}/index/${var.gsi_name}"
}

output "access_policy_name" {
  description = "Nombre de la política IAM de mínimo privilegio generada por el módulo."
  value       = aws_iam_policy.orders_table_access.name
}

output "access_policy_arn" {
  description = "ARN de la política que puede adjuntarse al rol de ejecución de la aplicación."
  value       = aws_iam_policy.orders_table_access.arn
}

output "attached_execution_role_name" {
  description = "Rol al que el módulo adjuntó la política, o null cuando la asociación se administra fuera del módulo."
  value       = try(aws_iam_role_policy_attachment.orders_table_access[0].role, null)
}

// === ARCHIVO: infra/terraform.tfvars.example ===
# =============================================================================
# Ejemplo de valores para la infraestructura de ordenes
# =============================================================================
# Copie este archivo por entorno y ajuste unicamente los valores, por ejemplo:
#
#   cp terraform.tfvars.example environments/dev/terraform.tfvars
#   terraform plan -var-file=environments/dev/terraform.tfvars
#
# La region la fija el scaffold en providers.tf (us-east-1). Si mas adelante se
# parametriza, la variable de region se declara en variables.tf y su valor de
# ejemplo se documenta en este archivo; no se escriben regiones dentro de los
# recursos para evitar configuraciones divergentes.
#
# Este archivo NO contiene secretos. Las credenciales se resuelven con la
# cadena estandar del proveedor AWS (variables de entorno, perfil compartido,
# SSO o rol de instancia). Nunca versione access keys en tfvars.

# Identidad del proyecto y del entorno. El entorno debe ser un identificador
# corto en minusculas porque se usa en nombres de recursos y en etiquetas.
project_name = "orders-crud"
environment  = "dev"

# Tabla de ordenes. El modo bajo demanda evita capacidad aprovisionada
# innecesaria y es el unico valor admitido por el modulo.
table_name   = "orders"
billing_mode = "PAY_PER_REQUEST"

# Indice secundario global para consultar ordenes por cliente y rango de
# fechas sin ejecutar operaciones Scan. La aplicacion referencia este nombre.
gsi_name = "customerId-createdAt-index"

# Endurecimiento por entorno. En desarrollo pueden mantenerse desactivados
# para recrear la tabla con rapidez; en ambientes compartidos conviene
# activarlos y combinarlos con una estrategia de copias de seguridad.
enable_point_in_time_recovery = false
deletion_protection_enabled   = false

# Rol IAM al que se adjunta la politica de minimo privilegio del modulo.
# Use null cuando la asociacion se administre fuera de esta configuracion.
execution_role_name = null

# Etiquetas base para inventario y costos. El modulo agrega sus propias
# etiquetas de proyecto, entorno, recurso y herramienta de gestion.
tags = {
  Application = "orders-crud"
  Owner       = "team-orders"
  CostCenter  = "cc-0000"
  ManagedBy   = "terraform"
}

// === ARCHIVO: infra/README.md ===
# Infraestructura de ordenes en DynamoDB

Configuracion de Terraform que crea la tabla de ordenes, el indice de consultas
por cliente y fecha, y la politica IAM de minimo privilegio que consume la
aplicacion. La raiz compone el modulo reutilizable modules/orders-table y los
valores cambian por entorno mediante archivos tfvars, sin duplicar recursos.

## Estructura

    .
    ├── versions.tf                  # Terraform 1.9.x y AWS Provider 5.100.0
    ├── providers.tf                 # Region fija del scaffold: us-east-1
    ├── variables.tf                 # Contrato de entrada de la raiz
    ├── main.tf                      # Composicion del modulo orders-table
    ├── outputs.tf                   # Valores que consume la aplicacion
    ├── terraform.tfvars.example     # Plantilla de valores sin secretos
    ├── environments/
    │   └── local/
    │       └── terraform.tfvars     # Valores del entorno local
    └── modules/
        └── orders-table/
            ├── variables.tf         # Parametros y validaciones del modulo
            ├── dynamodb-orders.tf   # Tabla bajo demanda y GSI
            ├── iam-access-policy.tf # Politica acotada a tabla e indice
            └── outputs.tf           # Nombre, ARN e indice expuestos

## Requisitos

- Terraform 1.9.x (la configuracion exige >= 1.9.0 y < 2.0.0).
- Acceso a AWS con la cadena estandar de credenciales del proveedor. No se
  declaran access keys en ningun archivo de esta carpeta.
- Para desarrollo de la aplicacion: DynamoDB Local levantado por el componente
  infra-local mediante docker-compose.yml, y las variables de entorno que la
  aplicacion usa para apuntar a ese endpoint.

## Configuracion

Los valores por defecto modelan un entorno local seguro: facturacion
PAY_PER_REQUEST, sin recuperacion a un punto en el tiempo y sin proteccion de
borrado para poder recrear la tabla. Cada entorno entrega su propio tfvars en
environments/<entorno>/terraform.tfvars.

- project_name y environment identifican los recursos y alimentan etiquetas.
- table_name define el nombre fisico; en local se usa sufijo para evitar
  colisiones con ambientes compartidos.
- gsi_name debe mantenerse alineado con la aplicacion, porque el codigo indica
  el nombre del indice al consultar por cliente y rango de fechas.
- execution_role_name adjunta la politica generada al rol de ejecucion. Si es
  null, la politica queda disponible en un output para asociarla externamente.
- tags agrega las etiquetas de inventario y costos del entorno.

La region no se parametriza en esta entrega: providers.tf la fija en us-east-1.
El archivo terraform.tfvars.example documenta los valores de referencia y no
contiene secretos.

## Ejecucion

Desde esta carpeta, con credenciales resueltas por el entorno:

    terraform fmt -check -recursive
    terraform init
    terraform validate
    terraform plan -var-file=environments/local/terraform.tfvars
    terraform apply -var-file=environments/local/terraform.tfvars

fmt, validate y plan son obligatorios antes de apply. Revise el plan para
confirmar que solo se crean la tabla, el indice y la politica esperados.

El entorno local sirve para validar la configuracion y nombrar recursos sin
colisiones. Un apply real crea recursos en AWS; la aplicacion en desarrollo
puede seguir usando DynamoDB Local sin cambiar el modelo de datos.

El estado no se versiona. Para trabajo compartido configure un backend remoto
por entorno (por ejemplo S3 con bloqueo) agregando la configuracion de backend
y pasandola con -backend-config durante init. Mantenga fuera del control de
versiones el estado, la carpeta .terraform y los tfvars con datos sensibles.

## Salidas

- orders_table_name: nombre fisico de la tabla que la aplicacion recibe como
  configuracion para las operaciones CRUD.
- orders_table_arn: ARN de la tabla, util para observabilidad, auditoria y
  composicion con otros modulos.
- orders_access_policy_arn: ARN de la politica de minimo privilegio lista para
  adjuntarse al rol de ejecucion cuando no se usa execution_role_name.

## Decisiones y limites

La tabla usa orderId como clave de particion y PAY_PER_REQUEST. El GSI
customerId-createdAt-index proyecta todos los atributos y es la unica via de
busqueda por cliente y fecha; la aplicacion no debe usar Scan. La politica IAM
se limita a las acciones necesarias sobre el ARN de la tabla y de su indice.
La eliminacion de la infraestructura se realiza con destroy usando el mismo
tfvars del entorno, previa revision del plan de destruccion.

// === ARCHIVO: infra/environments/local/terraform.tfvars ===
# =============================================================================
# Valores del entorno local
# =============================================================================
# Este archivo solo cambia valores: la definicion de recursos vive en la raiz
# (main.tf, variables.tf) y en el modulo modules/orders-table. No duplique
# recursos para el entorno local.
#
# Uso desde la carpeta de infraestructura:
#   terraform plan  -var-file=environments/local/terraform.tfvars
#   terraform apply -var-file=environments/local/terraform.tfvars

project_name = "orders-crud"
environment  = "local"

# Sufijo local para no colisionar con tablas de ambientes compartidos cuando
# se prueba un apply real contra una cuenta de desarrollo.
table_name   = "orders-local"
billing_mode = "PAY_PER_REQUEST"

# El nombre del indice se mantiene estable porque la aplicacion lo referencia
# al consultar ordenes por cliente y rango de fechas; no se usa Scan.
gsi_name = "customerId-createdAt-index"

# En local se permite recrear la tabla sin friccion: sin recuperacion continua
# y sin proteccion de borrado. Estos valores se endurecen por entorno.
enable_point_in_time_recovery = false
deletion_protection_enabled   = false

# Sin rol de ejecucion en local. La politica se crea y queda disponible en el
# output orders_access_policy_arn para adjuntarla manualmente si se requiere.
# Las credenciales de la aplicacion local las resuelve la cadena del proveedor
# o el endpoint de DynamoDB Local; no se escriben llaves en este archivo.
execution_role_name = null

# Etiquetas de inventario y costos. El modulo agrega las etiquetas minimas de
# proyecto, entorno, recurso y herramienta de gestion.
tags = {
  Application = "orders-crud"
  Environment = "local"
  Owner       = "team-orders"
  ManagedBy   = "terraform"
}

// === ARCHIVO: infra/main.tf ===
# El proveedor base y las restricciones de versión ya están declarados en
# providers.tf y versions.tf. Esta configuración con alias permite aplicar
# etiquetas por defecto a los recursos del módulo sin duplicar el proveedor base.
locals {
  aws_region = "us-east-1"

  common_tags = merge(
    var.tags,
    {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Component   = "orders-table"
    }
  )
}

provider "aws" {
  alias  = "orders_infrastructure"
  region = local.aws_region

  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

module "orders_table" {
  source = "./modules/orders-table"

  providers = {
    aws = aws.orders_infrastructure
  }

  project_name = var.project_name
  environment  = var.environment
  table_name   = var.table_name
  billing_mode = var.billing_mode

  partition_key_name          = "orderId"
  customer_id_attribute_name  = "customerId"
  created_at_attribute_name   = "createdAt"
  gsi_name                    = var.gsi_name
  enable_point_in_time_recovery = var.enable_point_in_time_recovery
  deletion_protection_enabled   = var.deletion_protection_enabled
  execution_role_name           = var.execution_role_name

  tags = local.common_tags
}

// === ARCHIVO: infra/outputs.tf ===
output "orders_table_name" {
  description = "Nombre de la tabla DynamoDB que la aplicación debe usar para persistir las órdenes."
  value       = module.orders_table.table_name
}

output "orders_table_arn" {
  description = "ARN de la tabla de órdenes para composición de políticas, auditoría y observabilidad."
  value       = module.orders_table.table_arn
}

output "orders_table_id" {
  description = "Identificador asignado por DynamoDB a la tabla de órdenes."
  value       = module.orders_table.table_id
}

output "orders_partition_key_name" {
  description = "Atributo que identifica de forma única cada orden dentro de la tabla."
  value       = module.orders_table.partition_key_name
}

output "orders_customer_created_at_index_name" {
  description = "Nombre del índice que utiliza la aplicación para consultar órdenes por cliente y rango de fechas."
  value       = module.orders_table.customer_created_at_index_name
}

output "orders_customer_created_at_index_arn" {
  description = "ARN del índice secundario global utilizado por las consultas de órdenes."
  value       = module.orders_table.customer_created_at_index_arn
}

output "orders_access_policy_name" {
  description = "Nombre de la política IAM de mínimo privilegio asociada a la tabla y a su índice."
  value       = module.orders_table.access_policy_name
}

output "orders_access_policy_arn" {
  description = "ARN de la política IAM que debe adjuntarse al rol de ejecución cuando la asociación se administre externamente."
  value       = module.orders_table.access_policy_arn
}

output "orders_execution_role_name" {
  description = "Rol de ejecución al que se adjuntó la política, o null si la asociación se administra fuera de esta composición."
  value       = module.orders_table.attached_execution_role_name
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.

Tablas de DynamoDB: `orders-test` (pk `orderId`).


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "orders-test" "orderId"

```

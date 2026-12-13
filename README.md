# Implementación de operaciones CRUD de ordenes en DynamoDB

El sistema debe permitir la gestión de ordenes a través de una interfaz de usuario construida en React, persistiendo los datos en DynamoDB. El objetivo es implementar las operaciones CRUD (Crear, Leer, Actualizar, Eliminar) para las ordenes y versionar la infraestructura utilizando Terraform.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Persistir ordenes en DynamoDB desde la interfaz |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 10 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm · Terraform 1.5+.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial y persistencia de ordenes

**Objetivo:** Configurar el entorno de desarrollo y permitir la creación y persistencia de ordenes en DynamoDB.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Configura el entorno de desarrollo utilizando Terraform para versionar la infraestructura.
- Implementa la funcionalidad para crear y persistir una orden en DynamoDB desde la interfaz de usuario.
- Verifica que la orden se guarda correctamente en la base de datos.

**Entregable:** Entorno de desarrollo configurado y funcionalidad de creación y persistencia de ordenes implementada.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza Terraform para gestionar la infraestructura como código.
- Implementa la lógica de negocio en el servidor para interactuar con DynamoDB.

</details>

### Fase 2: Implementación de lectura y actualización de ordenes

**Objetivo:** Implementar la funcionalidad para leer y actualizar ordenes en DynamoDB.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Implementa la funcionalidad para leer una orden existente de DynamoDB y mostrarla en la interfaz de usuario.
- Agrega la funcionalidad para actualizar una orden existente en DynamoDB desde la interfaz de usuario.
- Verifica que la orden se actualiza correctamente en la base de datos.

**Entregable:** Funcionalidad de lectura y actualización de ordenes implementada.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza los métodos adecuados de DynamoDB para leer y actualizar datos.
- Implementa la lógica de negocio en el servidor para manejar las solicitudes de lectura y actualización.

</details>

### Fase 3: Implementación de eliminación de ordenes y versionado de infraestructura

**Objetivo:** Implementar la funcionalidad para eliminar ordenes en DynamoDB y versionar la infraestructura utilizando Terraform.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Materializa la eliminación en el servicio de dominio, el adaptador DynamoDB y la acción React; la infraestructura de apoyo no sustituye esas piezas de lógica.
- Actualiza el módulo Terraform de la tabla de ordenes con required_version, versión del proveedor y las claves e índices que consumen los adaptadores.
- Entrega la configuración dentro del control de versiones del proyecto y comprueba terraform fmt y terraform validate antes de dar la fase por terminada.

**Entregable:** Eliminación idempotente disponible desde la interfaz y cambio de infraestructura de ordenes entregado como un diff de Terraform versionado, revisable y validado.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza los métodos adecuados de DynamoDB para eliminar datos.
- Implementa la lógica de negocio en el servidor para manejar las solicitudes de eliminación.

</details>

### Fase 4: Optimización y pruebas de la implementación

**Objetivo:** Optimizar la implementación y realizar pruebas exhaustivas de la funcionalidad CRUD de ordenes.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Reescribe la optimización como lógica implementable: valida y pagina búsquedas por cliente y fecha en OrderSearchService y ejecuta la lectura con Query sobre el índice en DynamoOrderSearchRepository.
- No uses Scan ni una relectura completa como sustituto de la paginación; un cursor inválido o un fallo del servicio debe propagarse sin reintentos ocultos.
- Ejecuta la regresión de creación, lectura, actualización y eliminación sobre servicios, adaptadores y componentes React, incluyendo duplicados, datos inválidos, conflictos, elementos inexistentes y fallos de DynamoDB.
- Documenta claves, índice, cursores, errores y comandos de verificación; si el índice cambia la infraestructura, actualiza y valida también el módulo Terraform versionado.

**Entregable:** Consulta paginada de ordenes optimizada mediante un índice DynamoDB, suite de regresión CRUD con escenarios de fallo y documentación operativa verificable.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza buenas prácticas de desarrollo para optimizar el código.
- Implementa pruebas unitarias y de integración para verificar el funcionamiento correcto de la funcionalidad.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué son las operaciones CRUD y cómo se implementan en DynamoDB?
- **paraQueSirve**: ¿Para qué sirve versionar la infraestructura utilizando Terraform?
- **comoSeUsa**: ¿Cómo se utiliza React para construir la interfaz de usuario?
- **erroresComunes**: ¿Cuáles son los errores comunes al implementar operaciones CRUD en DynamoDB y cómo se pueden evitar?
- **queDecisionesImplica**: ¿Qué decisiones implica la implementación de operaciones CRUD en DynamoDB desde la interfaz?

## Criterios de Evaluacion

- Implementación correcta de las operaciones CRUD en DynamoDB.
- Configuración adecuada de Terraform para versionar la infraestructura.
- Funcionalidad de lectura, actualización y eliminación de ordenes implementada y verificada.
- Optimización del código y realización de pruebas unitarias y de integración.
- Documentación del proceso de implementación y las decisiones tomadas.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial y persistencia de ordenes | Validación de comandos y reglas de creación de ordenes | `api/src/application/orders/create-order.service.ts:CreateOrderService` | Un formulario React envía una orden válida y la API persiste exactamente una vez el mismo identificador, estado inicial y versión.; La escritura en DynamoDB incluye una condición que impide sobrescribir una orden existente.; Una orden inválida o duplicada no produce escrituras exitosas ni confirmaciones engañosas en la interfaz.; Un fallo del cliente DynamoDB se transforma en un error de persistencia controlado y el formulario conserva los datos ingresados. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial y persistencia de ordenes | Persistencia condicional en DynamoDB y traducción de errores del SDK | `api/src/infrastructure/persistence/dynamodb/dynamo-order.repository.ts:DynamoOrderRepository` | Un formulario React envía una orden válida y la API persiste exactamente una vez el mismo identificador, estado inicial y versión.; La escritura en DynamoDB incluye una condición que impide sobrescribir una orden existente.; Una orden inválida o duplicada no produce escrituras exitosas ni confirmaciones engañosas en la interfaz.; Un fallo del cliente DynamoDB se transforma en un error de persistencia controlado y el formulario conserva los datos ingresados. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial y persistencia de ordenes | Formularios React con envío asíncrono y manejo de errores | `client/src/features/orders/components/OrderCreateForm.tsx:OrderCreateForm` | Un formulario React envía una orden válida y la API persiste exactamente una vez el mismo identificador, estado inicial y versión.; La escritura en DynamoDB incluye una condición que impide sobrescribir una orden existente.; Una orden inválida o duplicada no produce escrituras exitosas ni confirmaciones engañosas en la interfaz.; Un fallo del cliente DynamoDB se transforma en un error de persistencia controlado y el formulario conserva los datos ingresados. | — | — |
| f2 — Implementación de lectura y actualización de ordenes | Consultas de dominio y semántica de recursos inexistentes | `api/src/application/orders/order-read.service.ts:OrderReadService` | La interfaz puede consultar una orden por identificador y mostrar sus datos o un estado de no encontrada.; Una actualización válida persiste los cambios e incrementa la versión exactamente una vez.; Las transiciones de estado inválidas, las ordenes inexistentes y los conflictos de versión no modifican el item.; La interfaz distingue una actualización confirmada de un conflicto o fallo de persistencia. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de lectura y actualización de ordenes | Lecturas GetItem y mapeo resiliente de items DynamoDB | `api/src/infrastructure/persistence/dynamodb/dynamo-order.reader.ts:DynamoOrderReader` | La interfaz puede consultar una orden por identificador y mostrar sus datos o un estado de no encontrada.; Una actualización válida persiste los cambios e incrementa la versión exactamente una vez.; Las transiciones de estado inválidas, las ordenes inexistentes y los conflictos de versión no modifican el item.; La interfaz distingue una actualización confirmada de un conflicto o fallo de persistencia. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de lectura y actualización de ordenes | Transiciones de estado y concurrencia optimista | — | La interfaz puede consultar una orden por identificador y mostrar sus datos o un estado de no encontrada.; Una actualización válida persiste los cambios e incrementa la versión exactamente una vez.; Las transiciones de estado inválidas, las ordenes inexistentes y los conflictos de versión no modifican el item.; La interfaz distingue una actualización confirmada de un conflicto o fallo de persistencia. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de lectura y actualización de ordenes | Actualizaciones condicionales con UpdateItem | `api/src/infrastructure/persistence/dynamodb/dynamo-order.updater.ts:DynamoOrderUpdater` | La interfaz puede consultar una orden por identificador y mostrar sus datos o un estado de no encontrada.; Una actualización válida persiste los cambios e incrementa la versión exactamente una vez.; Las transiciones de estado inválidas, las ordenes inexistentes y los conflictos de versión no modifican el item.; La interfaz distingue una actualización confirmada de un conflicto o fallo de persistencia. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de lectura y actualización de ordenes | Edición React con carga remota y conflictos de concurrencia | `client/src/features/orders/components/OrderEditor.tsx:OrderEditor` | La interfaz puede consultar una orden por identificador y mostrar sus datos o un estado de no encontrada.; Una actualización válida persiste los cambios e incrementa la versión exactamente una vez.; Las transiciones de estado inválidas, las ordenes inexistentes y los conflictos de versión no modifican el item.; La interfaz distingue una actualización confirmada de un conflicto o fallo de persistencia. | — | — |
| f3 — Implementación de eliminación de ordenes y versionado de infraestructura | Casos de uso de eliminación idempotente | — | Tras confirmar la eliminación en la interfaz, el item desaparece de DynamoDB y la fila solo se retira cuando la operación termina correctamente.; Eliminar dos veces la misma orden es idempotente y no genera un error de negocio.; Un identificador inválido o un fallo de DynamoDB no produce una confirmación falsa ni elimina la fila de la interfaz.; El diff de Terraform queda versionado, fija las versiones requeridas y supera las comprobaciones de formato y validación. | — | — |
| f3 — Implementación de eliminación de ordenes y versionado de infraestructura | Eliminación DynamoDB con resultado observable | — | Tras confirmar la eliminación en la interfaz, el item desaparece de DynamoDB y la fila solo se retira cuando la operación termina correctamente.; Eliminar dos veces la misma orden es idempotente y no genera un error de negocio.; Un identificador inválido o un fallo de DynamoDB no produce una confirmación falsa ni elimina la fila de la interfaz.; El diff de Terraform queda versionado, fija las versiones requeridas y supera las comprobaciones de formato y validación. | — | — |
| f3 — Implementación de eliminación de ordenes y versionado de infraestructura | Acciones destructivas React con confirmación y estado optimista controlado | `client/src/features/orders/components/OrderDeleteAction.tsx:OrderDeleteAction` | Tras confirmar la eliminación en la interfaz, el item desaparece de DynamoDB y la fila solo se retira cuando la operación termina correctamente.; Eliminar dos veces la misma orden es idempotente y no genera un error de negocio.; Un identificador inválido o un fallo de DynamoDB no produce una confirmación falsa ni elimina la fila de la interfaz.; El diff de Terraform queda versionado, fija las versiones requeridas y supera las comprobaciones de formato y validación. | — | — |
| f4 — Optimización y pruebas de la implementación | Validación de consultas paginadas y propagación explícita de errores | — | La búsqueda por cliente y intervalo de fechas usa Query sobre el índice, respeta el límite solicitado y devuelve un cursor opaco cuando existen más resultados.; No se emite ScanCommand y una página vacía no inventa un cursor siguiente.; Los criterios inválidos, cursores corruptos y fallos de DynamoDB producen errores diferenciados sin resultados parciales presentados como válidos.; La suite de regresión CRUD y la documentación quedan completas, incluidos los escenarios de error de API y React. | — | — |
| f4 — Optimización y pruebas de la implementación | Optimización de lecturas DynamoDB con Query, índices y paginación | — | La búsqueda por cliente y intervalo de fechas usa Query sobre el índice, respeta el límite solicitado y devuelve un cursor opaco cuando existen más resultados.; No se emite ScanCommand y una página vacía no inventa un cursor siguiente.; Los criterios inválidos, cursores corruptos y fallos de DynamoDB producen errores diferenciados sin resultados parciales presentados como válidos.; La suite de regresión CRUD y la documentación quedan completas, incluidos los escenarios de error de API y React. | — | — |

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*

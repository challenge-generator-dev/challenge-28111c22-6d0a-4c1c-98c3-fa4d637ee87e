# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de operaciones CRUD de ordenes en DynamoDB**.

| | |
|---|---|
| Tema | Persistir ordenes en DynamoDB desde la interfaz |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript 5.7 / NestJS 10 |
| Patron arquitectonico | Arquitectura hexagonal/clean por agregado Order: modelos y puertos en dominio, casos de uso en aplicación y adaptadores HTTP/DynamoDB en infraestructura, con API REST, concurrencia optimista y paginación por cursores. |
| Tiempo estimado | 10 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1189.0
- @aws-sdk/lib-dynamodb 3.1189.0
- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- class-transformer 0.5.1
- class-validator 0.15.1
- dotenv 18.0.10
- express 5.3.0
- reflect-metadata 0.2.2
- rxjs 7.8.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial y persistencia de ordenes**: Entorno de desarrollo configurado y funcionalidad de creación y persistencia de ordenes implementada.
- **Fase 2 — Implementación de lectura y actualización de ordenes**: Funcionalidad de lectura y actualización de ordenes implementada.
- **Fase 3 — Implementación de eliminación de ordenes y versionado de infraestructura**: Eliminación idempotente disponible desde la interfaz y cambio de infraestructura de ordenes entregado como un diff de Terraform versionado, revisable y validado.
- **Fase 4 — Optimización y pruebas de la implementación**: Consulta paginada de ordenes optimizada mediante un índice DynamoDB, suite de regresión CRUD con escenarios de fallo y documentación operativa verificable.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/application/orders/create-order.service.ts` — La pieza p1 (Validación de comandos y reglas de creación de ordenes, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/persistence/dynamodb/dynamo-order.repository.ts` — La pieza p2 (Persistencia condicional en DynamoDB y traducción de errores del SDK, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/orders/order-read.service.ts` — La pieza p4 (Consultas de dominio y semántica de recursos inexistentes, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/persistence/dynamodb/dynamo-order.reader.ts` — La pieza p5 (Lecturas GetItem y mapeo resiliente de items DynamoDB, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/persistence/dynamodb/dynamo-order.updater.ts` — La pieza p7 (Actualizaciones condicionales con UpdateItem, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/components/OrderCreateForm.tsx` — La pieza p3 (Formularios React con envío asíncrono y manejo de errores, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/components/OrderEditor.tsx` — La pieza p8 (Edición React con carga remota y conflictos de concurrencia, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/components/OrderDeleteAction.tsx` — La pieza p11 (Acciones destructivas React con confirmación y estado optimista controlado, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/features/orders/components/OrderSearchFilters.tsx` — absorbida: fuga de la pieza p3
- [ ] `client/src/features/orders/pages/OrdersPage.tsx` — absorbida: fuga de la pieza p3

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

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (5)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `api/src/acceptance/f1.test.ts` — `OrderCreatorRepository.save`
      Se invoca `save` sobre `OrderCreatorRepository`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/acceptance/f2.test.ts` — `OrderReaderRepository.getById`
      Se invoca `getById` sobre `OrderReaderRepository`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/infrastructure/http/dto/order.dto.ts` — `OrderResponseShape.toPrimitives`
      Se invoca `toPrimitives` sobre `OrderResponseShape`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/infrastructure/http/mappers/order-http.mapper.ts` — `OrderHttpMapper.map`
      Se invoca `map` sobre `OrderHttpMapper`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/infrastructure/http/mappers/order-http.mapper.ts` — `OrderHttpMapper.trim`
      Se invoca `trim` sobre `OrderHttpMapper`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (77)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/shared/errors/application-errors.ts`
- `api/src/domain/model/order.ts`
- `api/src/domain/model/order-commands.ts`
- `api/src/domain/model/order-queries.ts`
- `api/src/domain/port/order-creator.repository.ts`
- `api/src/domain/port/order-reader.repository.ts`
- `api/src/application/orders/create-order.service.ts`
- `api/src/infrastructure/persistence/dynamodb/dynamo-order.repository.ts`
- `api/src/application/orders/order-read.service.ts`
- `api/src/infrastructure/persistence/dynamodb/dynamo-order.reader.ts`
- `api/src/application/orders/update-order.service.ts`
- `api/src/infrastructure/persistence/dynamodb/dynamo-order.updater.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/domain/port/order-update.repository.ts`
- `api/src/domain/port/order-delete.repository.ts`
- `api/src/domain/port/order-search.repository.ts`
- `api/src/domain/port/id-generator.ts`
- `api/src/application/orders/delete-order.service.ts`
- `api/src/infrastructure/persistence/dynamodb/dynamo-order.deleter.ts`
- `api/src/application/orders/order-search.service.ts`
- `api/src/infrastructure/persistence/dynamodb/dynamo-order-search.repository.ts`
- `api/src/infrastructure/id/random-id.generator.ts`
- `api/src/infrastructure/config/environment.ts`
- `api/src/infrastructure/config/dynamodb.provider.ts`
- `api/src/infrastructure/http/dto/order.dto.ts`
- `api/src/infrastructure/http/mappers/order-http.mapper.ts`
- `api/src/infrastructure/http/controllers/create-order.controller.ts`
- `api/src/infrastructure/http/controllers/get-order.controller.ts`
- `api/src/infrastructure/http/controllers/update-order.controller.ts`
- `api/src/infrastructure/http/controllers/delete-order.controller.ts`
- `api/src/infrastructure/http/controllers/search-orders.controller.ts`
- `api/src/infrastructure/http/filters/app-exception.filter.ts`
- `api/src/main.ts`
- `api/src/app.module.ts`
- `client/src/main.tsx`
- `client/package.json`
- `client/tsconfig.json`
- `client/vite.config.ts`
- `client/index.html`
- `client/src/vite-env.d.ts`
- `client/src/shared/config/runtime-config.ts`
- `client/src/shared/http/api-error.ts`
- `client/src/shared/http/http-client.ts`
- `client/src/features/orders/model/order.ts`
- `client/src/features/orders/model/order-errors.ts`
- `client/src/features/orders/ports/orders-gateway.ts`
- `client/src/features/orders/components/OrderCreateForm.tsx`
- `client/src/features/orders/components/OrderEditor.tsx`
- `client/src/features/orders/components/OrderDeleteAction.tsx`
- `client/src/features/orders/ports/orders-gateway.context.ts`
- `client/src/features/orders/components/OrdersTable.tsx`
- `client/src/features/orders/components/OrderSearchFilters.tsx`
- `client/src/features/orders/hooks/useOrdersSearch.ts`
- `client/src/features/orders/pages/OrdersPage.tsx`
- `client/src/features/orders/pages/OrderEditPage.tsx`
- `client/src/app/App.tsx`
- `client/src/features/orders/adapters/order-api.types.ts`
- `client/src/features/orders/adapters/order-api.mapper.ts`
- `client/src/features/orders/adapters/orders-gateway.http.ts`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/variables.tf`
- `infra/modules/orders-table/variables.tf`
- `infra/modules/orders-table/dynamodb-orders.tf`
- `infra/modules/orders-table/iam-access-policy.tf`
- `infra/modules/orders-table/outputs.tf`
- `infra/terraform.tfvars.example`
- `infra/README.md`
- `infra/environments/local/terraform.tfvars`
- `infra/main.tf`
- `infra/outputs.tf`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src` (presente)
- `api/src/application/orders` (presente)
- `api/src/domain/model` (presente)
- `api/src/domain/port` (presente)
- `api/src/infrastructure/config` (presente)
- `api/src/infrastructure/http/controllers` (presente)
- `api/src/infrastructure/http/dto` (presente)
- `api/src/infrastructure/http/filters` (presente)
- `api/src/infrastructure/http/mappers` (presente)
- `api/src/infrastructure/id` (presente)
- `api/src/infrastructure/persistence/dynamodb` (presente)
- `api/src/shared/errors` (presente)
- `api/src/integration` (ausente)
- `client` (presente)
- `client/src` (presente)
- `client/src/app` (presente)
- `client/src/features/orders/adapters` (presente)
- `client/src/features/orders/components` (presente)
- `client/src/features/orders/hooks` (presente)
- `client/src/features/orders/model` (presente)
- `client/src/features/orders/pages` (presente)
- `client/src/features/orders/ports` (presente)
- `client/src/features/orders/__tests__` (ausente)
- `client/src/shared/config` (presente)
- `client/src/shared/http` (presente)
- `infra` (presente)
- `infra/modules` (presente)
- `infra/modules/orders-table` (presente)
- `infra/environments` (presente)
- `infra/environments/local` (presente)
- `infra/.` (ausente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Arquitectura hexagonal/clean por agregado Order: modelos y puertos en dominio, casos de uso en aplicación y adaptadores HTTP/DynamoDB en infraestructura, con API REST, concurrencia optimista y paginación por cursores.**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología React, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB desde la interfaz (corrida e2e matriz-6)
- Mision: Gestionar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*

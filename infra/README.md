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
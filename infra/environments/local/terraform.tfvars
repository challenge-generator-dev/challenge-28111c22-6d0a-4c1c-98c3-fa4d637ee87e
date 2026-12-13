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
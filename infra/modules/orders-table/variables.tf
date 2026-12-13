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
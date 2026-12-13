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
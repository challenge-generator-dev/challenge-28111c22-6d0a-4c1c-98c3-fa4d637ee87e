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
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
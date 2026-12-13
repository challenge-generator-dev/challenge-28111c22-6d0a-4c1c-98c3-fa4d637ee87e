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
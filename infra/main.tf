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
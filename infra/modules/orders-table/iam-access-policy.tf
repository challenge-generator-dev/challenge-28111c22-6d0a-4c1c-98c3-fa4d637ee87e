# El documento separa los permisos de elementos de los permisos de consulta.
# No se conceden Scan, administración de tablas ni acceso a otros recursos.
data "aws_iam_policy_document" "orders_table_access" {
  statement {
    sid    = "OrdersTableItemOperations"
    effect = "Allow"

    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
      "dynamodb:DescribeTable"
    ]

    resources = [
      aws_dynamodb_table.orders.arn
    ]
  }

  statement {
    sid    = "OrdersTableAndCustomerIndexQueries"
    effect = "Allow"

    actions = [
      "dynamodb:Query"
    ]

    resources = [
      aws_dynamodb_table.orders.arn,
      "${aws_dynamodb_table.orders.arn}/index/${var.gsi_name}"
    ]
  }
}

resource "aws_iam_policy" "orders_table_access" {
  name = "${var.project_name}-${var.environment}-orders-dynamodb-access"
  path = "/"

  description = "Permite las operaciones CRUD y las consultas por cliente sobre la tabla de órdenes del entorno ${var.environment}."
  policy      = data.aws_iam_policy_document.orders_table_access.json

  tags = merge(
    var.tags,
    {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
      Component   = "orders-persistence"
    }
  )
}

# La asociación es opcional para que la misma política pueda administrarse
# desde la composición raíz o adjuntarse al rol de ejecución de la aplicación.
resource "aws_iam_role_policy_attachment" "orders_table_access" {
  count = var.execution_role_name == null ? 0 : 1

  role       = var.execution_role_name
  policy_arn = aws_iam_policy.orders_table_access.arn
}
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsISO8601,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

const MAX_CUSTOMER_ID_LENGTH = 100;
const MAX_PRODUCT_ID_LENGTH = 120;
const MAX_ORDER_LINES = 100;
const MAX_ORDER_ID_LENGTH = 80;
const MAX_CURSOR_LENGTH = 4096;
const MAX_QUANTITY = 1_000_000;
const MAX_UNIT_PRICE = 1_000_000_000;

export class OrderLineInputDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_PRODUCT_ID_LENGTH)
  productId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_QUANTITY)
  quantity!: number;

  @Type(() => Number)
  @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_UNIT_PRICE)
  unitPrice!: number;
}

export class CreateOrderRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_CUSTOMER_ID_LENGTH)
  customerId!: string;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(MAX_ORDER_LINES)
  @ValidateNested({ each: true })
  @Type(() => OrderLineInputDto)
  lines!: OrderLineInputDto[];

  @IsString()
  @Matches(/^[A-Za-z]{3}$/)
  currency!: string;

  @IsOptional()
  @IsString()
  @MaxLength(MAX_ORDER_ID_LENGTH)
  @Matches(/^[A-Za-z0-9][A-Za-z0-9_-]*$/)
  orderId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ allowInfinity: false, allowNaN: false, maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_UNIT_PRICE)
  totalAmount?: number;
}

export class UpdateOrderRequestDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  version!: number;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z][A-Za-z0-9_]{0,39}$/)
  status?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(MAX_ORDER_LINES)
  @ValidateNested({ each: true })
  @Type(() => OrderLineInputDto)
  lines?: OrderLineInputDto[];

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z]{3}$/)
  currency?: string;
}

export class ListOrdersQueryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_CUSTOMER_ID_LENGTH)
  customerId!: string;

  @IsOptional()
  @IsISO8601({ strict: true })
  from?: string;

  @IsOptional()
  @IsISO8601({ strict: true })
  to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsString()
  @MaxLength(MAX_CURSOR_LENGTH)
  @Matches(/^[A-Za-z0-9+/_=-]+$/)
  cursor?: string;
}

export interface OrderLineResponseShape {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderResponseShape {
  orderId: string;
  customerId: string;
  lines: OrderLineResponseShape[];
  totalAmount: number;
  currency: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPageResponseShape {
  items: OrderResponseShape[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface DeleteOrderResponseShape {
  orderId: string;
  deleted: boolean;
}

export class OrderLineResponseDto implements OrderLineResponseShape {
  productId!: string;
  quantity!: number;
  unitPrice!: number;

  constructor(partial?: Partial<OrderLineResponseDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  static fromPrimitives(line: OrderLineResponseShape): OrderLineResponseDto {
    return new OrderLineResponseDto({
      productId: line.productId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    });
  }
}

export class OrderResponseDto implements OrderResponseShape {
  orderId!: string;
  customerId!: string;
  lines!: OrderLineResponseDto[];
  totalAmount!: number;
  currency!: string;
  status!: string;
  version!: number;
  createdAt!: string;
  updatedAt!: string;

  constructor(partial?: Partial<OrderResponseDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  static fromPrimitives(order: OrderResponseShape): OrderResponseDto {
    return new OrderResponseDto({
      orderId: order.orderId,
      customerId: order.customerId,
      lines: order.lines.map((line) => OrderLineResponseDto.fromPrimitives(line)),
      totalAmount: order.totalAmount,
      currency: order.currency,
      status: order.status,
      version: order.version,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    });
  }

  static fromOrder(order: { toPrimitives(): OrderResponseShape }): OrderResponseDto {
    return OrderResponseDto.fromPrimitives(order.toPrimitives());
  }
}

export class OrderPageResponseDto implements OrderPageResponseShape {
  items!: OrderResponseDto[];
  nextCursor?: string;
  hasMore!: boolean;

  constructor(partial?: Partial<OrderPageResponseDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  static fromPrimitives(page: OrderPageResponseShape): OrderPageResponseDto {
    return new OrderPageResponseDto({
      items: page.items.map((order) => OrderResponseDto.fromPrimitives(order)),
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    });
  }
}

export class DeleteOrderResponseDto implements DeleteOrderResponseShape {
  orderId!: string;
  deleted!: boolean;

  constructor(partial?: Partial<DeleteOrderResponseDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  static fromPrimitives(result: DeleteOrderResponseShape): DeleteOrderResponseDto {
    return new DeleteOrderResponseDto({
      orderId: result.orderId,
      deleted: result.deleted,
    });
  }
}

export {
  OrderLineInputDto as OrderLineInput,
  CreateOrderRequestDto as CreateOrderRequest,
  CreateOrderRequestDto as CreateOrderDto,
  UpdateOrderRequestDto as UpdateOrderRequest,
  UpdateOrderRequestDto as UpdateOrderDto,
  ListOrdersQueryDto as ListOrdersQuery,
  ListOrdersQueryDto as ListOrdersDto,
  OrderLineResponseDto as OrderLineResponse,
  OrderResponseDto as OrderResponse,
  OrderPageResponseDto as OrderPageResponse,
  DeleteOrderResponseDto as DeleteOrderResponse,
};
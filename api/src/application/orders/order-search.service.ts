import { Injectable } from '@nestjs/common';
import {
  OrderPage,
  OrderPageRequest,
  OrderPageRequestInput,
  OrderSearchCriteria,
  OrderSearchCriteriaInput,
} from '../../domain/model/order-queries';
import { OrderSearchRepository } from '../../domain/port/order-search.repository';
import {
  InvalidCursorError,
  InvalidOrderQueryError,
} from '../../shared/errors/application-errors';

export interface OrderSearchInput {
  customerId: string;
  from?: string;
  to?: string;
  limit?: number;
  cursor?: string;
}

export type OrderSearchUseCaseInput = OrderSearchInput;
export type SearchOrdersInput = OrderSearchInput;

interface NormalizedOrderSearch {
  readonly criteria: OrderSearchCriteria;
  readonly page: OrderPageRequest;
}

// Búsqueda paginada de órdenes por cliente y rango de fechas. Las operaciones
// de consulta delegan en el puerto de búsqueda; la validación vive aquí.
@Injectable()
export class OrderSearchService {
  constructor(
    private readonly orderSearchRepository: OrderSearchRepository,
  ) {}

  async search(input: OrderSearchInput): Promise<OrderPage>;
  async search(
    criteria: OrderSearchCriteriaInput,
    page?: OrderPageRequestInput,
  ): Promise<OrderPage>;
  async search(
    criteria: OrderSearchCriteria,
    page?: OrderPageRequest,
  ): Promise<OrderPage>;
  async search(
    inputOrCriteria:
      | OrderSearchInput
      | OrderSearchCriteriaInput
      | OrderSearchCriteria,
    pageInput?: OrderPageRequestInput | OrderPageRequest,
  ): Promise<OrderPage> {
    return this.runSearch(inputOrCriteria, pageInput);
  }

  async list(input: OrderSearchInput): Promise<OrderPage>;
  async list(
    criteria: OrderSearchCriteriaInput,
    page?: OrderPageRequestInput,
  ): Promise<OrderPage>;
  async list(
    criteria: OrderSearchCriteria,
    page?: OrderPageRequest,
  ): Promise<OrderPage>;
  async list(
    inputOrCriteria:
      | OrderSearchInput
      | OrderSearchCriteriaInput
      | OrderSearchCriteria,
    pageInput?: OrderPageRequestInput | OrderPageRequest,
  ): Promise<OrderPage> {
    return this.runSearch(inputOrCriteria, pageInput);
  }

  async listOrders(input: OrderSearchInput): Promise<OrderPage>;
  async listOrders(
    criteria: OrderSearchCriteriaInput,
    page?: OrderPageRequestInput,
  ): Promise<OrderPage>;
  async listOrders(
    criteria: OrderSearchCriteria,
    page?: OrderPageRequest,
  ): Promise<OrderPage>;
  async listOrders(
    inputOrCriteria:
      | OrderSearchInput
      | OrderSearchCriteriaInput
      | OrderSearchCriteria,
    pageInput?: OrderPageRequestInput | OrderPageRequest,
  ): Promise<OrderPage> {
    return this.runSearch(inputOrCriteria, pageInput);
  }

  private async runSearch(
    inputOrCriteria:
      | OrderSearchInput
      | OrderSearchCriteriaInput
      | OrderSearchCriteria,
    pageInput?: OrderPageRequestInput | OrderPageRequest,
  ): Promise<OrderPage> {
    const normalized = this.normalizeSearch(inputOrCriteria, pageInput);

    return this.orderSearchRepository.search(
      normalized.criteria,
      normalized.page,
    );
  }

  private normalizeSearch(
    inputOrCriteria:
      | OrderSearchInput
      | OrderSearchCriteriaInput
      | OrderSearchCriteria,
    pageInput?: OrderPageRequestInput | OrderPageRequest,
  ): NormalizedOrderSearch {
    try {
      if (inputOrCriteria instanceof OrderSearchCriteria) {
        this.assertDateRange(inputOrCriteria);

        return {
          criteria: inputOrCriteria,
          page: this.normalizePage(pageInput, undefined),
        };
      }

      if (
        inputOrCriteria === null ||
        typeof inputOrCriteria !== 'object' ||
        Array.isArray(inputOrCriteria)
      ) {
        throw new InvalidOrderQueryError(
          'The order search query must be an object',
        );
      }

      const source = inputOrCriteria as OrderSearchInput;
      const criteria = OrderSearchCriteria.create({
        customerId: source.customerId,
        from: source.from,
        to: source.to,
      });

      this.assertDateRange(criteria);

      return {
        criteria,
        page: this.normalizePage(pageInput, source),
      };
    } catch (error) {
      if (
        error instanceof InvalidOrderQueryError ||
        error instanceof InvalidCursorError
      ) {
        throw error;
      }

      const message =
        error instanceof Error && error.message.trim().length > 0
          ? error.message
          : 'The order search query is not valid';

      throw new InvalidOrderQueryError(message);
    }
  }

  private normalizePage(
    pageInput: OrderPageRequestInput | OrderPageRequest | undefined,
    source: OrderSearchInput | undefined,
  ): OrderPageRequest {
    if (pageInput instanceof OrderPageRequest) {
      return pageInput;
    }

    if (pageInput !== undefined && pageInput !== null) {
      return OrderPageRequest.create({
        limit: pageInput.limit,
        cursor: pageInput.cursor,
      });
    }

    return OrderPageRequest.create({
      limit: source?.limit,
      cursor: source?.cursor,
    });
  }

  private assertDateRange(criteria: OrderSearchCriteria): void {
    const from = criteria.fromDate;
    const to = criteria.toDate;

    if (
      from !== undefined &&
      to !== undefined &&
      from.getTime() > to.getTime()
    ) {
      throw new InvalidOrderQueryError(
        'The start date must be earlier than or equal to the end date',
        {
          from: criteria.from,
          to: criteria.to,
        },
      );
    }
  }
}
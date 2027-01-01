/** What every endpoint sends when it worked. */
export interface BaseSuccessResponse<TData> {
  success: true;
  message: string;
  data: TData;
}

/** What every endpoint sends when it failed. `errors` has one message per wrong field. */
export interface BaseErrorResponse {
  success: false;
  message: string;
  data: { errors?: Record<string, string> };
}

export type BaseApiResponse<TData> = BaseSuccessResponse<TData> | BaseErrorResponse;

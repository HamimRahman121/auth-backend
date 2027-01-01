import type { BaseApiResponse } from "@algonyx-platform/schemas-types/types";
import { API_URL, UNKNOWN_ERROR } from "@/shared/constants/api";

export interface ApiFailure {
  ok: false;
  /** 0 when the backend did not answer. */
  status: number;
  message: string;
  /** One message per wrong field. */
  errors: Record<string, string>;
}

export type ApiResult<TData> = { ok: true; data: TData } | ApiFailure;

interface DataSchema<TData> {
  parse(data: unknown): TData;
}

/** Calls the backend and checks its answer. Never throws: a failure is a result too. */
export async function apiRequest<TData>(
  path: string,
  schema: DataSchema<TData>,
  init: { method: "GET" } | { method: "POST"; body: unknown },
): Promise<ApiResult<TData>> {
  try {
    const response = await fetch(`${API_URL}/api/auth/v1${path}`, {
      method: init.method,
      credentials: "include",
      ...(init.method === "POST" && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(init.body),
      }),
    });
    const body: BaseApiResponse<unknown> = await response.json();
    if (body.success) return { ok: true, data: schema.parse(body.data) };

    return {
      ok: false,
      status: response.status,
      message: body.message ?? UNKNOWN_ERROR,
      errors: body.data?.errors ?? {},
    };
  } catch {
    return { ok: false, status: 0, message: UNKNOWN_ERROR, errors: {} };
  }
}

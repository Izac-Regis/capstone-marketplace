import { AppError } from "@/domain/errors/app-error";

export interface BackendErrorBody {
  code?: string;
  message?: string;
  details?: unknown[];
}

export interface JsonApiErrorObject {
  status?: string;
  code?: string;
  title?: string;
  detail?: string;
  source?: { parameter?: string; pointer?: string };
}

export function toAppError(status: number, body: unknown): AppError {
  const jsonApiError = firstJsonApiError(body);
  const errorBody: BackendErrorBody = isRecord(body) ? body : {};

  const message =
    jsonApiError?.detail ??
    jsonApiError?.title ??
    (typeof errorBody.message === "string" && errorBody.message.length > 0
      ? errorBody.message
      : defaultMessage(status));

  const code =
    jsonApiError?.code ??
    jsonApiError?.title ??
    (typeof errorBody.code === "string" ? errorBody.code : undefined);

  const options = {
    status,
    code,
    details: Array.isArray(errorBody.details) ? errorBody.details : undefined,
  };

  if (status === 400 || status === 422) {
    return new AppError("validation", message, options);
  }
  if (status === 401) {
    return new AppError("unauthorized", message, options);
  }
  if (status === 403) {
    return new AppError("forbidden", message, options);
  }
  if (status === 404) {
    return new AppError("not-found", message, options);
  }
  if (status === 409) {
    return new AppError("conflict", message, options);
  }
  return new AppError("unexpected", message, options);
}

function firstJsonApiError(body: unknown): JsonApiErrorObject | undefined {
  if (!isRecord(body) || !Array.isArray(body.errors)) {
    return undefined;
  }

  const first = body.errors[0];
  return isRecord(first) ? (first as JsonApiErrorObject) : undefined;
}

function defaultMessage(status: number): string {
  if (status >= 500) {
    return "O servidor não conseguiu concluir a operação.";
  }
  return "Não foi possível concluir a operação.";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

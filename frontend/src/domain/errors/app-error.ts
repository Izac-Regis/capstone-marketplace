export type AppErrorKind =
  "unauthorized" | "forbidden" | "not-found" | "validation" | "conflict" | "network" | "unexpected";

export interface AppErrorOptions {
  status?: number;
  code?: string;
  details?: unknown[];
  cause?: unknown;
}

export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly status?: number;
  readonly code?: string;
  readonly details?: unknown[];

  constructor(kind: AppErrorKind, message: string, options: AppErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = "AppError";
    this.kind = kind;
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

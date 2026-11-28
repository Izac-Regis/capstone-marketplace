import { AppError } from "@/domain/errors/app-error";
import { toAppError } from "./api-error";

export type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  query?: Record<string, QueryValue>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  cache?: RequestCache;
  /** Sobrescreve o timeout padrão do cliente (útil para uploads maiores). */
  timeoutMs?: number;
}

export interface MutationOptions extends RequestOptions {
  body?: unknown;
}

export interface HttpClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>;
  post<T>(path: string, options?: MutationOptions): Promise<T>;
  put<T>(path: string, options?: MutationOptions): Promise<T>;
  patch<T>(path: string, options?: MutationOptions): Promise<T>;
  delete<T>(path: string, options?: RequestOptions): Promise<T>;
}

export interface FetchHttpClientOptions {
  // absoluta no servidor, relativa no browser (/api/proxy)
  baseUrl: string;
  // só no servidor; no browser o proxy lê o cookie httpOnly
  getToken?: () => string | null | Promise<string | null>;
  timeoutMs?: number;
  defaultHeaders?: Record<string, string>;
}

const DEFAULT_TIMEOUT_MS = 15_000;

export class FetchHttpClient implements HttpClient {
  private readonly baseUrl: string;
  private readonly getToken?: () => string | null | Promise<string | null>;
  private readonly timeoutMs: number;
  private readonly defaultHeaders: Record<string, string>;

  constructor(options: FetchHttpClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, "");
    this.getToken = options.getToken;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.defaultHeaders = options.defaultHeaders ?? {};
  }

  get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>("GET", path, options);
  }

  post<T>(path: string, options?: MutationOptions): Promise<T> {
    return this.request<T>("POST", path, options);
  }

  put<T>(path: string, options?: MutationOptions): Promise<T> {
    return this.request<T>("PUT", path, options);
  }

  patch<T>(path: string, options?: MutationOptions): Promise<T> {
    return this.request<T>("PATCH", path, options);
  }

  delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>("DELETE", path, options);
  }

  private async request<T>(
    method: string,
    path: string,
    options: RequestOptions & { body?: unknown } = {},
  ): Promise<T> {
    const url = this.buildUrl(path, options.query);
    const headers = new Headers({
      Accept: "application/json",
      ...this.defaultHeaders,
      ...options.headers,
    });

    const token = await this.getToken?.();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    let body: BodyInit | undefined;
    if (options.body instanceof FormData) {
      body = options.body;
    } else if (options.body !== undefined) {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(options.body);
    }

    const signal = options.signal ?? AbortSignal.timeout(options.timeoutMs ?? this.timeoutMs);

    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body,
        signal,
        cache: options.cache ?? (typeof window === "undefined" ? "no-store" : "default"),
      });
    } catch (error) {
      throw new AppError("network", "Falha de comunicação com o servidor.", { cause: error });
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const rawBody = await response.text();
    const parsedBody: unknown = rawBody ? parseJson(rawBody) : undefined;

    if (!response.ok) {
      throw toAppError(response.status, parsedBody);
    }

    return parsedBody as T;
  }

  private buildUrl(path: string, query?: Record<string, QueryValue>): string {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const base = this.baseUrl ? `${this.baseUrl}${normalizedPath}` : normalizedPath;

    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value === undefined || value === null || value === "") {
        continue;
      }
      search.set(key, String(value));
    }

    const queryString = search.toString();
    return queryString ? `${base}?${queryString}` : base;
  }
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return raw;
  }
}

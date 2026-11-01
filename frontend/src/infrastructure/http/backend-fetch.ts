import "server-only";

import { serverEnv } from "../config/server-env";

export function backendUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${serverEnv.apiUrl}${normalizedPath}`;
}

export function backendFetch(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(backendUrl(path), { ...init, cache: "no-store" });
}

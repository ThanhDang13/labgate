/**
 * HTTP request options passed to the adapter.
 */
export interface HttpRequestOptions {
  url: string;
  method: string;
  params?: Record<string, unknown>;
  body?: unknown;
  headers?: Record<string, string>;
  timeout?: number;
}

/**
 * HTTP adapter interface — the port that any HTTP client must implement.
 * Adapters are responsible for executing the actual HTTP request.
 */
export interface HttpAdapter {
  request<T>(options: HttpRequestOptions): Promise<T>;
  stream<T>(options: HttpRequestOptions): AsyncGenerator<T>;
}

export interface RequestHeaders {
  Authorization?: `Bearer ${string}`;
  "Content-Type"?: "application/json" | "multipart/form-data";
  Accept?: string;
  "X-Request-ID"?: string;
  "X-Correlation-ID"?: string;
}

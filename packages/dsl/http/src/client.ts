/* eslint-disable @typescript-eslint/no-explicit-any */
import type { CompileError } from "@yasa/primitives";
import type {
  Contract,
  AnyContractDefinition,
  InferBodyInput,
  InferParamsInput,
  InferQueryInput,
  InferResponse
} from "./types";
import type { HttpAdapter, HttpRequestOptions, RequestHeaders } from "./adapter";
import z from "zod";

export interface ClientOptions {
  adapter: HttpAdapter;
  baseUrl: string;
  getHeaders?: () => RequestHeaders | Promise<RequestHeaders>;
  timeout?: number;
  retry?: { attempts: number; delay?: number; when?: (status: number) => boolean };
  onRequest?: (options: HttpRequestOptions) => HttpRequestOptions;
  onResponse?: <TData>(data: TData) => TData;
  onError?: (status: number, data: unknown) => never;
}

// Work directly with TDef, not Contract<TDef>
// Omit properties when schema is never
// Note: TDef["params"] can be `never | undefined` because the property is optional
type CallOptionsForDef<TDef extends AnyContractDefinition> = (TDef["params"] extends
  never | undefined
  ? {}
  : {
      params: TDef["params"] extends infer P ? (P extends z.ZodType ? z.input<P> : never) : never;
    }) &
  (TDef["query"] extends never | undefined
    ? {}
    : {
        query: TDef["query"] extends infer Q ? (Q extends z.ZodType ? z.input<Q> : never) : never;
      }) &
  (TDef["body"] extends never | undefined
    ? {}
    : {
        body: TDef["body"] extends infer B ? (B extends z.ZodType ? z.input<B> : never) : never;
      }) & {
    timeout?: number;
  };

type HasRequiredOptionsForDef<TDef extends AnyContractDefinition> = TDef["params"] extends
  never | undefined
  ? TDef["query"] extends never | undefined
    ? TDef["body"] extends never | undefined
      ? false
      : true
    : true
  : true;

type InferResponseForDef<TDef extends AnyContractDefinition> = TDef["response"] extends infer R
  ? R extends z.ZodType
    ? z.output<R>
    : never
  : never;

interface ClientState {
  adapter?: HttpAdapter;
  baseUrl?: string;
  getHeaders?: () => RequestHeaders | Promise<RequestHeaders>;
  timeout?: number;
  retry?: { attempts: number; delay?: number; when?: (status: number) => boolean };
  onRequest?: (options: HttpRequestOptions) => HttpRequestOptions;
  onResponse?: <TData>(data: TData) => TData;
  onError?: (status: number, data: unknown) => never;
}

type MissingParts<TAdapter extends HttpAdapter | undefined, TBaseUrl extends string | undefined> =
  | ([TAdapter] extends [HttpAdapter] ? never : ".adapter()")
  | ([TBaseUrl] extends [string] ? never : ".baseUrl()");

type BuildGuard<
  TAdapter extends HttpAdapter | undefined,
  TBaseUrl extends string | undefined,
  Self
> = [MissingParts<TAdapter, TBaseUrl>] extends [never]
  ? Self
  : CompileError<`Cannot call .build() - missing ${MissingParts<TAdapter, TBaseUrl>}`>;

/**
 * Internal state for call builder - simpler than the intersection type
 */
type CallBuilderState<TDef extends AnyContractDefinition> = {
  params?: TDef["params"] extends infer P ? (P extends z.ZodType ? z.input<P> : never) : never;
  query?: TDef["query"] extends infer Q ? (Q extends z.ZodType ? z.input<Q> : never) : never;
  body?: TDef["body"] extends infer B ? (B extends z.ZodType ? z.input<B> : never) : never;
  timeout?: number;
};

/**
 * Fluent builder for making HTTP calls
 */
class CallBuilder<TDef extends AnyContractDefinition> {
  private state: CallBuilderState<TDef> = {};

  constructor(
    private readonly client: HttpClientImpl,
    private readonly contract: Contract<TDef>
  ) {}

  params(params: NonNullable<CallBuilderState<TDef>["params"]>): this {
    this.state.params = params;
    return this;
  }

  query(query: NonNullable<CallBuilderState<TDef>["query"]>): this {
    this.state.query = query;
    return this;
  }

  body(body: NonNullable<CallBuilderState<TDef>["body"]>): this {
    this.state.body = body;
    return this;
  }

  envelope(options: CallOptionsForDef<TDef>): this {
    // Type-safe merge of options into state
    if ("params" in options) this.state.params = options.params as CallBuilderState<TDef>["params"];
    if ("query" in options) this.state.query = options.query as CallBuilderState<TDef>["query"];
    if ("body" in options) this.state.body = options.body as CallBuilderState<TDef>["body"];
    if ("timeout" in options) this.state.timeout = options.timeout;
    return this;
  }

  timeout(ms: number): this {
    this.state.timeout = ms;
    return this;
  }

  async execute(): Promise<InferResponseForDef<TDef>> {
    return this.client.call(this.contract, this.state as CallOptionsForDef<TDef>);
  }

  then<TResult1 = InferResponseForDef<TDef>, TResult2 = never>(
    onfulfilled?: ((value: InferResponseForDef<TDef>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

export interface HttpClient {
  call<TDef extends AnyContractDefinition>(
    contract: Contract<TDef>
  ): CallBuilder<TDef>;

  stream<TDef extends AnyContractDefinition>(
    contract: Contract<TDef>,
    ...args: HasRequiredOptionsForDef<TDef> extends true
      ? [options: CallOptionsForDef<TDef>]
      : [options?: CallOptionsForDef<TDef>]
  ): AsyncGenerator<InferResponseForDef<TDef>>;
}

class HttpClientImpl implements HttpClient {
  constructor(private readonly options: ClientOptions) {}

  private async buildRequestOptions<TDef extends AnyContractDefinition>(
    contract: Contract<TDef>,
    callOptions?: CallOptionsForDef<TDef>
  ): Promise<HttpRequestOptions> {
    type Params = TDef["params"] extends infer P
      ? P extends z.ZodType
        ? z.input<P>
        : never
      : never;
    const params =
      callOptions && "params" in callOptions ? (callOptions.params as Params) : undefined;
    const path = params !== undefined ? contract.getFullPath(params) : contract.getFullPath();
    const url = new URL(this.options.baseUrl + path);

    type Query = TDef["query"] extends infer Q ? (Q extends z.ZodType ? z.input<Q> : never) : never;
    const query = callOptions && "query" in callOptions ? (callOptions.query as Query) : undefined;
    if (query) {
      for (const [key, value] of Object.entries(query as Record<string, unknown>)) {
        if (value !== null && value !== undefined) {
          url.searchParams.append(key, String(value));
        }
      }
    }

    let headers: Record<string, string> = {};
    if (this.options.getHeaders) {
      const dynamicHeaders = await this.options.getHeaders();
      headers = { ...(dynamicHeaders as Record<string, string>) };
    }

    type Body = TDef["body"] extends infer B ? (B extends z.ZodType ? z.input<B> : never) : never;
    const body = callOptions && "body" in callOptions ? (callOptions.body as Body) : undefined;
    const timeout =
      callOptions && "timeout" in callOptions ? callOptions.timeout : this.options.timeout;

    let requestOptions: HttpRequestOptions = {
      url: url.toString(),
      method: contract.getMethod(),
      body,
      headers,
      timeout
    };

    if (this.options.onRequest) {
      requestOptions = this.options.onRequest(requestOptions);
    }

    return requestOptions;
  }

  call<TDef extends AnyContractDefinition>(
    contract: Contract<TDef>,
    options?: CallOptionsForDef<TDef>
  ): Promise<InferResponseForDef<TDef>>;
  call<TDef extends AnyContractDefinition>(
    contract: Contract<TDef>
  ): CallBuilder<TDef>;
  call<TDef extends AnyContractDefinition>(
    contract: Contract<TDef>,
    options?: CallOptionsForDef<TDef>
  ): Promise<InferResponseForDef<TDef>> | CallBuilder<TDef> {
    // If options provided, execute immediately
    if (options !== undefined) {
      const attemptRequest = async (
        attemptsRemaining: number
      ): Promise<InferResponseForDef<TDef>> => {
        try {
          const requestOptions = await this.buildRequestOptions(contract, options);
          const response =
            await this.options.adapter.request<InferResponseForDef<TDef>>(requestOptions);

          if (this.options.onResponse) {
            return this.options.onResponse(response);
          }

          return response;
        } catch (error) {
          if (error && typeof error === "object" && "status" in error) {
            const httpError = error as { status: number; data: unknown };
            const shouldRetry = this.options.retry?.when?.(httpError.status) ?? false;

            if (shouldRetry && attemptsRemaining > 0) {
              const delayMs = this.options.retry?.delay ?? 0;
              if (delayMs > 0) {
                await new Promise((resolve) => setTimeout(resolve, delayMs));
              }
              return attemptRequest(attemptsRemaining - 1);
            }

            if (this.options.onError) {
              this.options.onError(httpError.status, httpError.data);
            }
          }

          throw error;
        }
      };

      return attemptRequest(this.options.retry?.attempts ?? 0);
    }

    // Otherwise return a builder
    return new CallBuilder(this, contract);
  }

  async *stream<TDef extends AnyContractDefinition>(
    contract: Contract<TDef>,
    ...args: any[]
  ): AsyncGenerator<InferResponseForDef<TDef>> {
    const requestOptions = await this.buildRequestOptions(contract, args[0]);
    yield* this.options.adapter.stream<InferResponseForDef<TDef>>(requestOptions);
  }
}

export class ClientBuilder<
  TAdapter extends HttpAdapter | undefined = undefined,
  TBaseUrl extends string | undefined = undefined
> {
  private constructor(private readonly state: ClientState) {}

  static create(): ClientBuilder<undefined, undefined> {
    return new ClientBuilder({});
  }

  adapter<A extends HttpAdapter>(adapter: A): ClientBuilder<A, TBaseUrl> {
    return new ClientBuilder({ ...this.state, adapter });
  }

  baseUrl<U extends string>(url: U): ClientBuilder<TAdapter, U> {
    return new ClientBuilder({ ...this.state, baseUrl: url });
  }

  timeout(ms: number): ClientBuilder<TAdapter, TBaseUrl> {
    return new ClientBuilder({ ...this.state, timeout: ms });
  }

  headers(
    getHeaders: () => RequestHeaders | Promise<RequestHeaders>
  ): ClientBuilder<TAdapter, TBaseUrl> {
    return new ClientBuilder({ ...this.state, getHeaders });
  }

  retry(config: {
    attempts: number;
    delay?: number;
    when?: (status: number) => boolean;
  }): ClientBuilder<TAdapter, TBaseUrl> {
    return new ClientBuilder({ ...this.state, retry: config });
  }

  onRequest(
    handler: (options: HttpRequestOptions) => HttpRequestOptions
  ): ClientBuilder<TAdapter, TBaseUrl> {
    return new ClientBuilder({ ...this.state, onRequest: handler });
  }

  onResponse(handler: <TData>(data: TData) => TData): ClientBuilder<TAdapter, TBaseUrl> {
    return new ClientBuilder({ ...this.state, onResponse: handler });
  }

  onError(handler: (status: number, data: unknown) => never): ClientBuilder<TAdapter, TBaseUrl> {
    return new ClientBuilder({ ...this.state, onError: handler });
  }

  build(this: BuildGuard<TAdapter, TBaseUrl, ClientBuilder<TAdapter, TBaseUrl>>): HttpClient {
    const self = this as unknown as ClientBuilder<HttpAdapter, string>;

    const options: ClientOptions = {
      adapter: self.state.adapter!,
      baseUrl: self.state.baseUrl!,
      getHeaders: self.state.getHeaders,
      timeout: self.state.timeout,
      retry: self.state.retry,
      onRequest: self.state.onRequest,
      onResponse: self.state.onResponse,
      onError: self.state.onError
    };

    return new HttpClientImpl(options);
  }
}

export function client(): ClientBuilder<undefined, undefined> {
  return ClientBuilder.create();
}

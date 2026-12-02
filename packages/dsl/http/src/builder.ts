/* eslint-disable @typescript-eslint/no-explicit-any */
import type { z } from "zod";
import { Name, assertName, type CompileError } from "@yasa/primitives";
import type { HttpMethod, ContractDefinition, Contract, AuthMethods } from "./types";
import type { ValidateParams } from "./path-validation";
import { contractRegistry } from "./registry";
import { createSignature } from "./signature";
import { INVALID_VERSION } from "./errors";

type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";

type AllDigits<S extends string> = S extends ""
  ? true
  : S extends `${Digit}${infer Rest}`
    ? AllDigits<Rest>
    : false;

type ValidVersion<V extends string> = V extends `v${infer N}`
  ? N extends ""
    ? CompileError<"Version must have a number after 'v', e.g. 'v1'">
    : N extends `0${string}`
      ? CompileError<"Version must be positive, without leading zeros, e.g. 'v1' (not 'v0' or 'v01')">
      : AllDigits<N> extends true
        ? unknown
        : CompileError<"Version must be a positive integer (no sign, decimal or exponent), e.g. 'v1'">
  : CompileError<"Version must start with 'v', e.g. 'v1'">;

const VERSION_REGEX = /^v[1-9]\d*$/;

interface BuilderState<
  TMethod extends HttpMethod | undefined,
  TPath extends string | undefined,
  TVersion extends string | undefined,
  TStatus extends number | undefined,
  TAuth extends keyof AuthMethods | undefined,
  TBody extends z.ZodType | never,
  TQuery extends z.ZodType | never,
  TParams extends z.ZodType | never,
  TResponse extends z.ZodType | never
> {
  readonly method?: TMethod;
  readonly path?: TPath;
  readonly version?: TVersion;
  readonly status?: TStatus;
  readonly summary?: string;
  readonly description?: string;
  readonly auth?: TAuth;
  readonly body?: TBody;
  readonly query?: TQuery;
  readonly params?: TParams;
  readonly response?: TResponse;
}

type MissingParts<
  TMethod extends HttpMethod | undefined,
  TPath extends string | undefined,
  TVersion extends string | undefined,
  TStatus extends number | undefined
> =
  | ([TMethod] extends [HttpMethod] ? never : ".method (get/post/put/patch/delete)")
  | ([TPath] extends [string] ? never : ".path()")
  | ([TVersion] extends [string] ? never : ".version()")
  | ([TStatus] extends [number] ? never : ".status()");

type BuildGuard<
  TMethod extends HttpMethod | undefined,
  TPath extends string | undefined,
  TVersion extends string | undefined,
  TStatus extends number | undefined,
  Self
> = [MissingParts<TMethod, TPath, TVersion, TStatus>] extends [never]
  ? Self
  : CompileError<`Cannot call .build() - missing ${MissingParts<TMethod, TPath, TVersion, TStatus>}`>;

export class ContractBuilder<
  TMethod extends HttpMethod | undefined = undefined,
  TPath extends string | undefined = undefined,
  TVersion extends string | undefined = undefined,
  TStatus extends number | undefined = undefined,
  TAuth extends keyof AuthMethods | undefined = undefined,
  TBody extends z.ZodType | never = never,
  TQuery extends z.ZodType | never = never,
  TParams extends z.ZodType | never = never,
  TResponse extends z.ZodType | never = never
> {
  private constructor(
    private readonly name: Name,
    private readonly state: BuilderState<
      TMethod,
      TPath,
      TVersion,
      TStatus,
      TAuth,
      TBody,
      TQuery,
      TParams,
      TResponse
    >
  ) {}

  static create(name: Name): ContractBuilder {
    return new ContractBuilder(name, {});
  }

  get<P extends string>(
    path: P
  ): ContractBuilder<"GET", P, TVersion, TStatus, TAuth, TBody, TQuery, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, method: "GET", path });
  }

  post<P extends string>(
    path: P
  ): ContractBuilder<"POST", P, TVersion, TStatus, TAuth, TBody, TQuery, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, method: "POST", path });
  }

  put<P extends string>(
    path: P
  ): ContractBuilder<"PUT", P, TVersion, TStatus, TAuth, TBody, TQuery, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, method: "PUT", path });
  }

  patch<P extends string>(
    path: P
  ): ContractBuilder<"PATCH", P, TVersion, TStatus, TAuth, TBody, TQuery, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, method: "PATCH", path });
  }

  delete<P extends string>(
    path: P
  ): ContractBuilder<"DELETE", P, TVersion, TStatus, TAuth, TBody, TQuery, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, method: "DELETE", path });
  }

  version<V extends `v${number}`>(
    version: V & ValidVersion<V>
  ): ContractBuilder<TMethod, TPath, V, TStatus, TAuth, TBody, TQuery, TParams, TResponse> {
    if (!VERSION_REGEX.test(version)) {
      throw INVALID_VERSION.create({ version });
    }
    return new ContractBuilder(this.name, { ...this.state, version });
  }

  status<S extends number>(
    status: S
  ): ContractBuilder<TMethod, TPath, TVersion, S, TAuth, TBody, TQuery, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, status });
  }

  summary(
    summary: string
  ): ContractBuilder<TMethod, TPath, TVersion, TStatus, TAuth, TBody, TQuery, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, summary });
  }

  description(
    description: string
  ): ContractBuilder<TMethod, TPath, TVersion, TStatus, TAuth, TBody, TQuery, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, description });
  }

  protected<A extends keyof AuthMethods>(
    authMethod: A
  ): ContractBuilder<TMethod, TPath, TVersion, TStatus, A, TBody, TQuery, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, auth: authMethod });
  }

  body<T extends z.ZodType>(
    schema: T
  ): ContractBuilder<TMethod, TPath, TVersion, TStatus, TAuth, T, TQuery, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, body: schema });
  }

  query<T extends z.ZodType>(
    schema: T
  ): ContractBuilder<TMethod, TPath, TVersion, TStatus, TAuth, TBody, T, TParams, TResponse> {
    return new ContractBuilder(this.name, { ...this.state, query: schema });
  }

  params<T extends z.ZodObject<any>>(
    schema: T
  ): ValidateParams<TPath & string, T> extends CompileError<string>
    ? ValidateParams<TPath & string, T>
    : ContractBuilder<TMethod, TPath, TVersion, TStatus, TAuth, TBody, TQuery, T, TResponse> {
    type Result =
      ValidateParams<TPath & string, T> extends CompileError<string>
        ? ValidateParams<TPath & string, T>
        : ContractBuilder<TMethod, TPath, TVersion, TStatus, TAuth, TBody, TQuery, T, TResponse>;

    return new ContractBuilder(this.name, { ...this.state, params: schema }) as Result;
  }

  response<T extends z.ZodType>(
    schema: T
  ): ContractBuilder<TMethod, TPath, TVersion, TStatus, TAuth, TBody, TQuery, TParams, T> {
    return new ContractBuilder(this.name, { ...this.state, response: schema });
  }

  build(
    this: BuildGuard<
      TMethod,
      TPath,
      TVersion,
      TStatus,
      ContractBuilder<TMethod, TPath, TVersion, TStatus, TAuth, TBody, TQuery, TParams, TResponse>
    >
  ) {
    const self = this as ContractBuilder<
      TMethod,
      TPath,
      TVersion,
      TStatus,
      TAuth,
      TBody,
      TQuery,
      TParams,
      TResponse
    >;

    // Validate contract name
    assertName(
      self.name,
      (value) => `Invalid contract name "${value}": expected "domain.action" lowercase`
    );

    const definition: ContractDefinition<
      TMethod & HttpMethod,
      TPath & string,
      TVersion & string,
      TStatus & number,
      TAuth,
      TBody,
      TQuery,
      TParams,
      TResponse
    > = {
      method: self.state.method!,
      path: self.state.path!,
      version: self.state.version!,
      status: self.state.status!,
      summary: self.state.summary,
      description: self.state.description,
      auth: self.state.auth,
      body: self.state.body,
      query: self.state.query,
      params: self.state.params,
      response: self.state.response
    };

    // Register with collision detection
    const signature = createSignature(definition.method, definition.version, definition.path);
    contractRegistry.register(self.name, definition as unknown as ContractDefinition, signature);

    // Return contract object directly
    // Compute params type directly from TParams generic since InferParams expects Contract<T>
    type ParamsType = TParams extends z.ZodType ? z.input<TParams> : never;

    return {
      definition,
      getBody(): TBody extends z.ZodType ? TBody : undefined {
        return definition.body as TBody extends z.ZodType ? TBody : undefined;
      },
      getQuery(): TQuery extends z.ZodType ? TQuery : undefined {
        return definition.query as TQuery extends z.ZodType ? TQuery : undefined;
      },
      getParams(): TParams extends z.ZodType ? TParams : undefined {
        return definition.params as TParams extends z.ZodType ? TParams : undefined;
      },
      getResponse(): TResponse extends z.ZodType ? TResponse : undefined {
        return definition.response as TResponse extends z.ZodType ? TResponse : undefined;
      },
      getFullPath(params?: ParamsType): string {
        let path = `/${definition.version}${definition.path}`;

        if (params) {
          for (const key in params as Record<string, unknown>) {
            path = path.replace(`:${key}`, String((params as Record<string, unknown>)[key]));
          }
        }

        return path;
      },
      getSignature(): string {
        return signature;
      },
      getStatus(): number {
        return definition.status;
      },
      getDescription(): string | undefined {
        return definition.description;
      },
      getAuth(): keyof AuthMethods | undefined {
        return definition.auth;
      },
      getMethod(): HttpMethod {
        return definition.method;
      },
      getSummary(): string | undefined {
        return definition.summary;
      }
    };
  }
}

export function contract(name: Name): ContractBuilder {
  return ContractBuilder.create(name);
}

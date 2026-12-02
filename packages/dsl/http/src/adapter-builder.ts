import type { CompileError } from "@yasa/primitives";
import type { HttpAdapter, HttpRequestOptions } from "./adapter";

type RequestHandler = <T>(options: HttpRequestOptions) => Promise<T>;
type StreamHandler = <T>(options: HttpRequestOptions) => AsyncGenerator<T>;

interface AdapterState {
  readonly request?: RequestHandler;
  readonly stream?: StreamHandler;
}

type MissingParts<TRequest extends boolean, TStream extends boolean> =
  | (TRequest extends true ? never : ".request()")
  | (TStream extends true ? never : ".stream()");

type BuildGuard<TRequest extends boolean, TStream extends boolean, Self> = [
  MissingParts<TRequest, TStream>
] extends [never]
  ? Self
  : CompileError<`Cannot call .build() - missing ${MissingParts<TRequest, TStream>}`>;

export class HttpAdapterBuilder<
  TRequest extends boolean = false,
  TStream extends boolean = false
> {
  private constructor(private readonly state: AdapterState) {}

  static create(): HttpAdapterBuilder<false, false> {
    return new HttpAdapterBuilder({});
  }

  request(callback: RequestHandler): HttpAdapterBuilder<true, TStream> {
    return new HttpAdapterBuilder({ ...this.state, request: callback });
  }

  stream(callback: StreamHandler): HttpAdapterBuilder<TRequest, true> {
    return new HttpAdapterBuilder({ ...this.state, stream: callback });
  }

  build(
    this: BuildGuard<TRequest, TStream, HttpAdapterBuilder<TRequest, TStream>>
  ): HttpAdapter {
    const self = this as unknown as HttpAdapterBuilder<true, true>;
    return {
      request: (options) => self.state.request!(options),
      stream: (options) => self.state.stream!(options)
    };
  }
}

export function adapter(): HttpAdapterBuilder<false, false> {
  return HttpAdapterBuilder.create();
}

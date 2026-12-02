import type { CompileError } from "@yasa/primitives";
import type { AppError } from "./types";
import type { ErrorNormalizer } from "./runtime";

type ErrorMatch<TError> = (error: unknown) => error is TError;
type Normalize<TError> = (error: TError) => AppError;

interface NormalizerState<TError> {
  readonly match?: ErrorMatch<TError>;
  readonly normalize?: Normalize<TError>;
}

type MissingParts<TMatch extends boolean, TNormalize extends boolean> =
  (TMatch extends true ? never : ".match()") | (TNormalize extends true ? never : ".normalize()");

type BuildGuard<TMatch extends boolean, TNormalize extends boolean, Self> = [
  MissingParts<TMatch, TNormalize>
] extends [never]
  ? Self
  : CompileError<`Cannot call .build() - missing ${MissingParts<TMatch, TNormalize>}`>;

export class NormalizerBuilder<
  TError = unknown,
  TMatch extends boolean = false,
  TNormalize extends boolean = false
> {
  private constructor(private readonly state: NormalizerState<TError>) {}

  static create<TError = unknown>(): NormalizerBuilder<TError, false, false> {
    return new NormalizerBuilder({});
  }

  match(predicate: ErrorMatch<TError>): NormalizerBuilder<TError, true, TNormalize> {
    return new NormalizerBuilder({
      ...this.state,
      match: predicate
    });
  }

  normalize(callback: Normalize<TError>): NormalizerBuilder<TError, TMatch, true> {
    return new NormalizerBuilder({
      ...this.state,
      normalize: callback
    });
  }

  build(
    this: BuildGuard<TMatch, TNormalize, NormalizerBuilder<TError, TMatch, TNormalize>>
  ): ErrorNormalizer {
    const self = this as unknown as NormalizerBuilder<TError, true, true>;
    const match = self.state.match as ErrorMatch<TError>;
    const normalize = self.state.normalize as Normalize<TError>;

    return {
      normalize(error) {
        return match(error) ? normalize(error) : undefined;
      }
    };
  }
}

export function normalizer<TError = unknown>(): NormalizerBuilder<TError, false, false> {
  return NormalizerBuilder.create<TError>();
}

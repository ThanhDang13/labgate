import { Inject } from "@nestjs/common";
import type { AnyDrizzleRuntime, ParamCheck } from "@yasa/dsl-drizzle";

type Ctor = abstract new (...args: any[]) => any;

export function Database<R extends AnyDrizzleRuntime>(
  runtime: R
): <T extends Ctor, I extends number>(
  target: T & ParamCheck<R, ConstructorParameters<T>[I]>,
  key: string | symbol | undefined,
  index: I
) => void {
  return (target, key, index) => {
    Inject(runtime.token)(target as object, key, index);
  };
}

import {
  InjectTransactionHost,
  Transactional as ClsTransactional
} from "@nestjs-cls/transactional";
import type { AnyDrizzleRuntime, ParamCheckOf } from "@yasa/dsl-drizzle";
import type { DrizzleTransactionHostOf } from "./transaction.types";

/**
 * Runs the decorated method in the transaction configured for the runtime.
 */
export function Transactional<R extends AnyDrizzleRuntime>(runtime: R): MethodDecorator {
  return ClsTransactional(runtime.name);
}

type Ctor = abstract new (...args: any[]) => any;

export function DatabaseTransaction<R extends AnyDrizzleRuntime>(
  runtime: R
): <T extends Ctor, I extends number>(
  target: T &
    ParamCheckOf<
      DrizzleTransactionHostOf<R>,
      ConstructorParameters<T>[I],
      `Parameter type does not match transaction host for ${R["name"]}`
    >,
  key: string | symbol | undefined,
  index: I
) => void {
  return (target, key, index) => {
    InjectTransactionHost(runtime.name)(target as object, key, index);
  };
}

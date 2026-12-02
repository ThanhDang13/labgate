import { applyDecorators, Header } from "@nestjs/common";
import { StrictMethodDecorator } from "@yasa/dsl-http";

import fastJson, { type Schema } from "fast-json-stringify";
import { ZodDto, ZodResponse } from "nestjs-zod";
import { z } from "zod";
import { SERIALIZATION_FAILED, toIssues } from "./errors";

export function Response<T extends ZodDto<z.ZodType, false>>(
  dto: T,
  options?: { strict?: boolean }
): StrictMethodDecorator<
  z.input<T["schema"]>,
  "Controller return type does not match @Response() DTO"
> {
  const jsonSchema = z.toJSONSchema(dto.schema, {
    target: "draft-7",
    override: (ctx) => {
      if (ctx.zodSchema instanceof z.ZodDate) {
        ctx.jsonSchema.type = "string";
        ctx.jsonSchema.format = "date-time";
      }
    },
    unrepresentable: "any"
  });

  const stringify = fastJson(jsonSchema as Schema);

  const serializeMethod: MethodDecorator = (
    _target,
    _propertyKey,
    descriptor: PropertyDescriptor
  ) => {
    const originalMethod = descriptor.value as (...args: unknown[]) => Promise<unknown>;

    const wrappedMethod = async function (this: unknown, ...args: unknown[]) {
      const result = await originalMethod.apply(this, args);
      if (typeof result === "string") return result;

      const shouldValidate = options?.strict ?? process.env.NODE_ENV !== "production";

      if (shouldValidate) {
        const parsed = dto.schema.safeParse(result);
        if (!parsed.success) {
          throw SERIALIZATION_FAILED.withCause(parsed.error).create({
            issues: toIssues(parsed.error)
          });
        }
        return stringify(parsed.data);
      }

      return stringify(result);
    };

    Object.defineProperty(wrappedMethod, "name", {
      value: originalMethod.name,
      configurable: true
    });

    for (const key of Reflect.getMetadataKeys(originalMethod)) {
      Reflect.defineMetadata(key, Reflect.getMetadata(key, originalMethod), wrappedMethod);
    }

    descriptor.value = wrappedMethod;
    return descriptor;
  };

  return applyDecorators(
    serializeMethod,
    ZodResponse({ type: dto }),
    Header("Content-Type", "application/json; charset=utf-8")
  ) as StrictMethodDecorator<
    z.input<T["schema"]>,
    "Controller return type does not match @Response() DTO"
  >;
}

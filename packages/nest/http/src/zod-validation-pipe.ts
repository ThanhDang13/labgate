import type { PipeTransform, Type } from "@nestjs/common";

import { createZodValidationPipe } from "nestjs-zod";
import { UNKNOWN_VALIDATION_FAILED, VALIDATION_FAILED, toIssues } from "./errors";
import { ZodError } from "zod";

export const ZodValidationPipe: Type<PipeTransform> = createZodValidationPipe({
  createValidationException: (error: unknown) => {
    if (error instanceof ZodError)
      return VALIDATION_FAILED.withCause(error).create({ issues: toIssues(error) });
    return UNKNOWN_VALIDATION_FAILED.withCause(error).create();
  },
  strictSchemaDeclaration: false
});

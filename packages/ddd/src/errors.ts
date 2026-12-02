import { error } from "@yasa/dsl-error";
import { z } from "zod";

export const PROPERTY_NOT_INITIALIZED = error()
  .code("property.not_initialized")
  .category("internal")
  .params(z.object({ propertyKey: z.string() }))
  .message((p) => `Property has not been initialized: ${p.propertyKey}`)
  .build();

export const PROPERTY_READONLY = error()
  .code("property.readonly")
  .category("validation")
  .params(z.object({ propertyKey: z.string() }))
  .message((p) => `Cannot assign to readonly property: ${p.propertyKey}`)
  .build();

import { Global, Module } from "@nestjs/common";
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from "@nestjs/core";
import { ZodSerializerInterceptor, ZodValidationPipe } from "nestjs-zod";
import {
  ConfigurableModuleClass,
  MODULE_OPTIONS_TOKEN,
  type ErrorModuleOptions
} from "./error.module-options";
import { ErrorExceptionFilter } from "./error-exception.filter";
import { ERROR_RUNTIME } from "./tokens";

@Global()
@Module({
  providers: [
    {
      provide: ERROR_RUNTIME,
      useFactory: (o: ErrorModuleOptions) => o.runtime,
      inject: [MODULE_OPTIONS_TOKEN]
    },
    { provide: APP_FILTER, useClass: ErrorExceptionFilter }
  ],
  exports: [ERROR_RUNTIME]
})
export class ErrorModule extends ConfigurableModuleClass {}

import { HttpException } from "@nestjs/common";
import { z } from "zod";
import { error, normalizer } from "@yasa/dsl-error";
import type { AppError } from "@yasa/dsl-error";

const params = z.object({ message: z.string() });
const message = (p: { message: string }) => p.message;

const BadRequest = error().code("http.bad_request").category("validation").params(params).message(message).build();
const Unauthorized = error().code("http.unauthorized").category("auth").params(params).message(message).build();
const Forbidden = error().code("http.forbidden").category("forbidden").params(params).message(message).build();
const NotFound = error().code("http.not_found").category("not_found").params(params).message(message).build();
const Conflict = error().code("http.conflict").category("conflict").params(params).message(message).build();

interface HttpErrorBuilder {
  withCause(cause: unknown): { create(params: { message: string }): AppError };
}

const BY_STATUS: Readonly<Record<number, HttpErrorBuilder>> = {
  400: BadRequest,
  401: Unauthorized,
  403: Forbidden,
  404: NotFound,
  409: Conflict
};

export const httpExceptionNormalizer = normalizer<HttpException>()
  .match(
    (value): value is HttpException =>
      value instanceof HttpException && BY_STATUS[value.getStatus()] !== undefined
  )
  .normalize((exception) =>
    BY_STATUS[exception.getStatus()].withCause(exception).create({ message: exception.message })
  )
  .build();

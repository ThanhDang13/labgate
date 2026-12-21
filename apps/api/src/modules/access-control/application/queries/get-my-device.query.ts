import type { IQuery } from "@nestjs/cqrs";

export type GetMyDeviceQueryPayload = { userId: string };

export class GetMyDeviceQuery implements IQuery {
  constructor(public readonly payload: GetMyDeviceQueryPayload) {}
}

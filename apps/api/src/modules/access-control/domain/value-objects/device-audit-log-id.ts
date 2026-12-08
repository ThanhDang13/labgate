import { ValueObject } from "@yasa/ddd";
import { v7 as uuidv7 } from "uuid";

export class DeviceAuditLogId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static generate(): DeviceAuditLogId {
    return new DeviceAuditLogId(uuidv7());
  }

  static rehydrate(value: string): DeviceAuditLogId {
    return new DeviceAuditLogId(value);
  }

  override toString(): string {
    return this.value;
  }
}

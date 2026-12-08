import { contract } from "@yasa/dsl-http";
import { listDeviceAuditLogsQuerySchema, listDeviceAuditLogsResponseSchema } from "../schemas/list-device-audit-logs.schema";

export const listDeviceAuditLogsContract = contract("device_audit_logs.list")
  .get("/device-audit-logs")
  .version("v1")
  .status(200)
  .summary("List device audit logs")
  .description("List device lifecycle audit trail (SUPER_ADMIN or user's own devices)")
  .protected("jwt")
  .query(listDeviceAuditLogsQuerySchema)
  .response(listDeviceAuditLogsResponseSchema)
  .build();

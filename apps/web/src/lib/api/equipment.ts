import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  approveDeviceUnlockRequestContract,
  rejectDeviceUnlockRequestContract,
  createReaderContract,
  listDeviceAuditLogsContract,
  listDeviceUnlockRequestsContract,
  listReadersContract,
  revokeDeviceContract,
  revokeReaderContract,
  updateReaderContract
} from "@labgate/contracts-http/access-control";
import { withAuth } from "@labgate/web/lib/api/api";

export const readersFn = createServerFn({ method: "GET" }).handler(() =>
  withAuth((api) => api.call(listReadersContract).execute())
);

export const createReaderFn = createServerFn({ method: "POST" })
  .validator(createReaderContract.getBody())
  .handler(({ data }) => withAuth((api) => api.call(createReaderContract).body(data).execute()));

export const updateReaderFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      params: updateReaderContract.getParams(),
      body: updateReaderContract.getBody()
    })
  )
  .handler(({ data }) =>
    withAuth((api) => api.call(updateReaderContract).envelope(data).execute())
  );

export const revokeReaderFn = createServerFn({ method: "POST" })
  .validator(revokeReaderContract.getParams())
  .handler(({ data }) => withAuth((api) => api.call(revokeReaderContract).params(data).execute()));

export const deviceUnlockRequestsFn = createServerFn({ method: "GET" })
  .validator(listDeviceUnlockRequestsContract.getQuery())
  .handler(({ data }) =>
    withAuth((api) => api.call(listDeviceUnlockRequestsContract).query(data).execute())
  );

export const approveDeviceUnlockRequestFn = createServerFn({ method: "POST" })
  .validator(approveDeviceUnlockRequestContract.getParams())
  .handler(({ data }) =>
    withAuth((api) => api.call(approveDeviceUnlockRequestContract).params(data).execute())
  );

export const rejectDeviceUnlockRequestFn = createServerFn({ method: "POST" })
  .validator(rejectDeviceUnlockRequestContract.getParams())
  .handler(({ data }) =>
    withAuth((api) => api.call(rejectDeviceUnlockRequestContract).params(data).execute())
  );

export const deviceAuditLogsFn = createServerFn({ method: "GET" })
  .validator(listDeviceAuditLogsContract.getQuery())
  .handler(({ data }) =>
    withAuth((api) => api.call(listDeviceAuditLogsContract).query(data).execute())
  );

export const revokeDeviceFn = createServerFn({ method: "POST" })
  .validator(revokeDeviceContract.getParams())
  .handler(({ data }) => withAuth((api) => api.call(revokeDeviceContract).params(data).execute()));

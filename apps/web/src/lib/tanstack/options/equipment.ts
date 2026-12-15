import { mutationOptions, queryOptions } from "@tanstack/react-query";
import type { InferBodyInput, InferParamsInput, InferQueryInput } from "@yasa/dsl-http";
import type {
  approveDeviceUnlockRequestContract,
  rejectDeviceUnlockRequestContract,
  createReaderContract,
  listDeviceAuditLogsContract,
  listDeviceUnlockRequestsContract,
  revokeDeviceContract,
  revokeReaderContract,
  updateReaderContract
} from "@labgate/contracts-http/access-control";
import {
  approveDeviceUnlockRequestFn,
  rejectDeviceUnlockRequestFn,
  createReaderFn,
  deviceAuditLogsFn,
  deviceUnlockRequestsFn,
  readersFn,
  revokeDeviceFn,
  revokeReaderFn,
  updateReaderFn
} from "@labgate/web/lib/api/equipment";
import { allRoomsFn } from "@labgate/web/lib/api/rooms";

export const equipmentKeys = {
  readers: () => ["equipment", "readers"] as const,
  rooms: () => ["rooms", "equipment"] as const,
  unlockRequests: (query: InferQueryInput<typeof listDeviceUnlockRequestsContract>) =>
    ["equipment", "unlock-requests", query] as const,
  auditLogs: (query: InferQueryInput<typeof listDeviceAuditLogsContract>) =>
    ["equipment", "audit-logs", query] as const
};

export const readersOptions = () =>
  queryOptions({
    queryKey: equipmentKeys.readers(),
    queryFn: () => readersFn()
  });

export const equipmentRoomOptions = () =>
  queryOptions({
    queryKey: equipmentKeys.rooms(),
    queryFn: async () => {
      const page = (pageIndex: number) =>
        allRoomsFn({ data: { pageIndex, pageSize: 100, sortBy: "name", order: "asc" } });
      const first = await page(0);
      const data = [...first.data];
      for (let index = 1; index < first.meta.totalPages; index++) {
        const next = await page(index);
        data.push(...next.data);
      }
      return { data };
    }
  });

export const createReaderOptions = () =>
  mutationOptions({
    mutationFn: (body: InferBodyInput<typeof createReaderContract>) =>
      createReaderFn({ data: body }),
    meta: {
      invalidatesQuery: [equipmentKeys.readers()],
      successMessage: "Đã thêm đầu đọc mới",
      errorMessage: "Không thể thêm đầu đọc. Kiểm tra khóa công khai và phòng."
    }
  });

export const updateReaderOptions = () =>
  mutationOptions({
    mutationFn: (options: {
      params: InferParamsInput<typeof updateReaderContract>;
      body: InferBodyInput<typeof updateReaderContract>;
    }) => updateReaderFn({ data: options }),
    meta: {
      invalidatesQuery: [equipmentKeys.readers()],
      successMessage: "Đã cập nhật đầu đọc",
      errorMessage: "Không thể cập nhật đầu đọc."
    }
  });

export const revokeReaderOptions = () =>
  mutationOptions({
    mutationFn: (params: InferParamsInput<typeof revokeReaderContract>) =>
      revokeReaderFn({ data: params }),
    meta: {
      invalidatesQuery: [equipmentKeys.readers()],
      successMessage: "Đã thu hồi đầu đọc",
      errorMessage: "Không thể thu hồi đầu đọc."
    }
  });

export const deviceUnlockRequestsOptions = (
  query: InferQueryInput<typeof listDeviceUnlockRequestsContract>
) =>
  queryOptions({
    queryKey: equipmentKeys.unlockRequests(query),
    queryFn: () => deviceUnlockRequestsFn({ data: query })
  });

export const approveDeviceUnlockRequestOptions = () =>
  mutationOptions({
    mutationFn: (params: InferParamsInput<typeof approveDeviceUnlockRequestContract>) =>
      approveDeviceUnlockRequestFn({ data: params }),
    meta: {
      invalidatesQuery: [["equipment", "unlock-requests"], ["equipment", "audit-logs"], ["users"]],
      successMessage: "Đã duyệt yêu cầu mở khóa thiết bị",
      errorMessage: "Không thể duyệt yêu cầu mở khóa thiết bị."
    }
  });

export const rejectDeviceUnlockRequestOptions = () =>
  mutationOptions({
    mutationFn: (params: InferParamsInput<typeof rejectDeviceUnlockRequestContract>) =>
      rejectDeviceUnlockRequestFn({ data: params }),
    meta: {
      invalidatesQuery: [["equipment", "unlock-requests"]],
      successMessage: "Đã từ chối yêu cầu mở khóa",
      errorMessage: "Không thể từ chối yêu cầu mở khóa."
    }
  });

export const deviceAuditLogsOptions = (
  query: InferQueryInput<typeof listDeviceAuditLogsContract>
) =>
  queryOptions({
    queryKey: equipmentKeys.auditLogs(query),
    queryFn: () => deviceAuditLogsFn({ data: query })
  });

export const revokeDeviceOptions = () =>
  mutationOptions({
    mutationFn: (params: InferParamsInput<typeof revokeDeviceContract>) =>
      revokeDeviceFn({ data: params }),
    meta: {
      invalidatesQuery: [["equipment", "audit-logs"], ["equipment", "unlock-requests"], ["users"]],
      successMessage: "Đã thu hồi thiết bị",
      errorMessage: "Không thể thu hồi thiết bị."
    }
  });

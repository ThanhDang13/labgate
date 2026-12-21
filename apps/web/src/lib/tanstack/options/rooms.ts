import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { isNotFound, notFound } from "@tanstack/react-router";
import type { InferBodyInput, InferQuery } from "@yasa/dsl-http";
import type {
  grantRoomAccessContract,
  createRoomContract,
  changeRoomStatusContract,
  lookupRoomAccessCandidatesContract,
} from "@labgate/contracts-http/access-control";
import type { listUsersContract } from "@labgate/contracts-http/identity";
import {
  accessLogsFn,
  allRoomsFn,
  grantAccessFn,
  managedRoomsFn,
  revokeAccessFn,
  roomAccessFn,
  usersFn,
  roomManagersFn,
  assignManagerFn,
  revokeManagerFn,
  createRoomFn,
  getRoomFn,
  updateRoomFn,
  changeRoomStatusFn,
  lookupCandidatesFn,
} from "@labgate/web/lib/api/rooms";

export const saveRoomOptions = (roomId?: string) =>
  mutationOptions({
    mutationFn: async (body: InferBodyInput<typeof createRoomContract>) => {
      if (roomId) return updateRoomFn({ data: { params: { roomId }, body } });
      return createRoomFn({ data: body });
    },
    meta: {
      invalidatesQuery: [["rooms"]],
      successMessage: roomId ? "Đã cập nhật phòng" : "Đã tạo phòng",
      errorMessage: "Không thể lưu thông tin phòng.",
    },
  });

export const changeRoomStatusOptions = (roomId: string) =>
  mutationOptions({
    mutationFn: (body: InferBodyInput<typeof changeRoomStatusContract>) =>
      changeRoomStatusFn({ data: { params: { roomId }, body } }),
    meta: {
      invalidatesQuery: [["rooms"]],
      successMessage: "Đã cập nhật trạng thái phòng",
      errorMessage: "Không thể cập nhật trạng thái phòng.",
    },
  });

export const lookupCandidatesOptions = (roomId: string) =>
  mutationOptions({
    mutationFn: (
      body: InferBodyInput<typeof lookupRoomAccessCandidatesContract>,
    ) => lookupCandidatesFn({ data: { params: { roomId }, body } }),
    meta: {
      errorMessage: "Không thể tra cứu danh sách. Vui lòng kiểm tra lại.",
    },
  });

export const ROOM_ACCESS_FORBIDDEN = "ROOM_ACCESS_FORBIDDEN";

export const roomOptions = (userId: string, roomId: string) =>
  queryOptions({
    queryKey: ["rooms", userId, "detail", roomId],
    queryFn: async () => {
      const result = await getRoomFn({ data: { roomId } });
      if (result.ok) return result.room;
      if (result.status === 404)
        throw notFound({ routeId: "/_app/rooms/$roomId" });
      throw new Error(ROOM_ACCESS_FORBIDDEN);
    },
    retry: (failureCount, error) =>
      !(error instanceof Error && error.message === ROOM_ACCESS_FORBIDDEN) &&
      !isNotFound(error) &&
      failureCount < 3,
  });

export function roomsOptions(
  userId: string,
  admin: boolean,
  pageIndex: number,
) {
  const data = {
    pageIndex,
    pageSize: 12,
    order: "asc",
    sortBy: "name",
  } as const;
  return queryOptions({
    queryKey: ["rooms", userId, admin, data],
    queryFn: async () =>
      admin ? allRoomsFn({ data }) : managedRoomsFn({ data }),
  });
}

export function accessLogsOptions(
  userId: string,
  roomId: string | undefined,
  pageIndex: number,
  userSearch?: string,
) {
  const data = {
    roomId,
    userSearch,
    pageIndex,
    pageSize: 10,
    sortBy: "timestamp",
    order: "desc",
  } as const;
  return queryOptions({
    queryKey: ["access-logs", userId, data],
    queryFn: () => accessLogsFn({ data }),
  });
}

export const roomManagersOptions = (roomId: string) =>
  queryOptions({
    queryKey: ["room-managers", roomId],
    queryFn: () => roomManagersFn({ data: { roomId } }),
  });

export const assignManagerOptions = (roomId: string) =>
  mutationOptions({
    mutationFn: (instructorId: string) =>
      assignManagerFn({ data: { params: { roomId }, body: { instructorId } } }),
    meta: {
      invalidatesQuery: [roomManagersOptions(roomId).queryKey],
      successMessage: "Đã phân công quản lý phòng",
      errorMessage: "Không thể phân công giảng viên này.",
    },
  });

export const revokeManagerOptions = (roomId: string) =>
  mutationOptions({
    mutationFn: (roomManagerId: string) =>
      revokeManagerFn({ data: { roomId, roomManagerId } }),
    meta: {
      invalidatesQuery: [roomManagersOptions(roomId).queryKey],
      successMessage: "Đã gỡ phân công",
      errorMessage: "Không thể gỡ phân công.",
    },
  });

export const usersOptions = (data: InferQuery<typeof listUsersContract>) =>
  queryOptions({ queryKey: ["users", data], queryFn: () => usersFn({ data }) });

export const roomAccessOptions = (roomId: string) =>
  queryOptions({
    queryKey: ["room-access", roomId],
    queryFn: () => roomAccessFn({ data: { roomId } }),
  });

export const grantAccessOptions = (roomId: string) =>
  mutationOptions({
    mutationFn: (body: InferBodyInput<typeof grantRoomAccessContract>) =>
      grantAccessFn({ data: { params: { roomId }, body } }),
    meta: {
      invalidatesQuery: [roomAccessOptions(roomId).queryKey],
      successMessage: "Đã cấp quyền vào phòng",
      errorMessage:
        "Không thể cấp quyền. Kiểm tra mã người dùng và quyền hiện tại.",
    },
  });

export const revokeAccessOptions = (roomId: string) =>
  mutationOptions({
    mutationFn: (roomAccessId: string) =>
      revokeAccessFn({ data: { roomId, roomAccessId } }),
    meta: {
      invalidatesQuery: [roomAccessOptions(roomId).queryKey],
      successMessage: "Đã thu hồi quyền vào phòng",
      errorMessage: "Không thể thu hồi quyền vào phòng.",
    },
  });

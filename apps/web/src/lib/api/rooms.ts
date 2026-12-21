import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  assignRoomManagerContract,
  changeRoomStatusContract,
  createRoomContract,
  getRoomContract,
  updateRoomContract,
  lookupRoomAccessCandidatesContract,
  grantRoomAccessContract,
  listAccessLogsContract,
  listAllRoomsContract,
  listManagedRoomsContract,
  listRoomAccessContract,
  listRoomManagersContract,
  revokeRoomAccessContract,
  revokeRoomManagerContract
} from "@labgate/contracts-http/access-control";
import { listUsersContract } from "@labgate/contracts-http/identity";
import { withAuth } from "@labgate/web/lib/api/api";

export const getRoomFn = createServerFn({ method: "GET" })
  .validator(getRoomContract.getParams())
  .handler(async ({ data }) => {
    try {
      const room = await withAuth((api) => api.call(getRoomContract).params(data).execute());
      return { ok: true as const, room };
    } catch (error) {
      if (typeof error === "object" && error !== null && "status" in error) {
        if (error.status === 403 || error.status === 404) {
          return { ok: false as const, status: error.status };
        }
      }

      throw error;
    }
  });

export const createRoomFn = createServerFn({ method: "POST" })
  .validator(createRoomContract.getBody())
  .handler(({ data }) => withAuth((api) => api.call(createRoomContract).body(data).execute()));

export const updateRoomFn = createServerFn({ method: "POST" })
  .validator(
    z.object({ params: updateRoomContract.getParams(), body: updateRoomContract.getBody() })
  )
  .handler(({ data }) => withAuth((api) => api.call(updateRoomContract).envelope(data).execute()));

export const changeRoomStatusFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      params: changeRoomStatusContract.getParams(),
      body: changeRoomStatusContract.getBody()
    })
  )
  .handler(({ data }) =>
    withAuth((api) => api.call(changeRoomStatusContract).envelope(data).execute())
  );

export const lookupCandidatesFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      params: lookupRoomAccessCandidatesContract.getParams(),
      body: lookupRoomAccessCandidatesContract.getBody()
    })
  )
  .handler(({ data }) =>
    withAuth((api) => api.call(lookupRoomAccessCandidatesContract).envelope(data).execute())
  );

export const allRoomsFn = createServerFn({ method: "GET" })
  .validator(listAllRoomsContract.getQuery())
  .handler(({ data }) => withAuth((api) => api.call(listAllRoomsContract).query(data).execute()));

export const managedRoomsFn = createServerFn({ method: "GET" })
  .validator(listManagedRoomsContract.getQuery())
  .handler(({ data }) =>
    withAuth((api) => api.call(listManagedRoomsContract).query(data).execute())
  );

export const accessLogsFn = createServerFn({ method: "GET" })
  .validator(listAccessLogsContract.getQuery())
  .handler(({ data }) => withAuth((api) => api.call(listAccessLogsContract).query(data).execute()));

export const roomAccessFn = createServerFn({ method: "GET" })
  .validator(listRoomAccessContract.getParams())
  .handler(({ data }) =>
    withAuth((api) => api.call(listRoomAccessContract).params(data).execute())
  );

export const grantAccessFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      params: grantRoomAccessContract.getParams(),
      body: grantRoomAccessContract.getBody()
    })
  )
  .handler(({ data }) =>
    withAuth((api) => api.call(grantRoomAccessContract).envelope(data).execute())
  );

export const revokeAccessFn = createServerFn({ method: "POST" })
  .validator(revokeRoomAccessContract.getParams())
  .handler(({ data }) =>
    withAuth((api) => api.call(revokeRoomAccessContract).params(data).execute())
  );

export const roomManagersFn = createServerFn({ method: "GET" })
  .validator(listRoomManagersContract.getParams())
  .handler(({ data }) =>
    withAuth((api) => api.call(listRoomManagersContract).params(data).execute())
  );

export const assignManagerFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      params: assignRoomManagerContract.getParams(),
      body: assignRoomManagerContract.getBody()
    })
  )
  .handler(({ data }) =>
    withAuth((api) => api.call(assignRoomManagerContract).envelope(data).execute())
  );

export const revokeManagerFn = createServerFn({ method: "POST" })
  .validator(revokeRoomManagerContract.getParams())
  .handler(({ data }) =>
    withAuth((api) => api.call(revokeRoomManagerContract).params(data).execute())
  );

export const usersFn = createServerFn({ method: "GET" })
  .validator(listUsersContract.getQuery())
  .handler(({ data }) => withAuth((api) => api.call(listUsersContract).query(data).execute()));

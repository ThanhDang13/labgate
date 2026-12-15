import {
  createClerkContract,
  listClerksContract,
  updateClerkContract,
  deleteClerkContract,
  resetClerkPasswordContract
} from "@labgate/contracts-http/identity";
import { CallOptions } from "@yasa/dsl-http";
import { withAuth } from "@labgate/web/lib/api/api";
import { createServerFn } from "@tanstack/react-start";

export const listClerksFn = createServerFn({ method: "GET" })
  .validator((data: CallOptions<typeof listClerksContract>) => data)
  .handler(async ({ data }) => {
    return withAuth(async (api) => {
      return api.call(listClerksContract, data);
    });
  });

export const createClerkFn = createServerFn({ method: "POST" })
  .validator((data: CallOptions<typeof createClerkContract>) => data)
  .handler(async ({ data }) => {
    return withAuth(async (api) => {
      return api.call(createClerkContract, data);
    });
  });

export const updateClerkFn = createServerFn({ method: "POST" })
  .validator((data: CallOptions<typeof updateClerkContract>) => data)
  .handler(async ({ data }) => {
    return withAuth(async (api) => {
      return api.call(updateClerkContract, data);
    });
  });

export const deleteClerkFn = createServerFn({ method: "POST" })
  .validator((data: CallOptions<typeof deleteClerkContract>) => data)
  .handler(async ({ data }) => {
    return withAuth(async (api) => {
      return api.call(deleteClerkContract, data);
    });
  });

export const resetClerkPasswordFn = createServerFn({ method: "POST" })
  .validator((data: CallOptions<typeof resetClerkPasswordContract>) => data)
  .handler(async ({ data }) => {
    return withAuth(async (api) => {
      return api.call(resetClerkPasswordContract, data);
    });
  });

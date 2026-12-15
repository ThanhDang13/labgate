import { createServerFn } from "@tanstack/react-start";
import { getCurrentUserContract, loginContract } from "@labgate/contracts-http/identity";
import {
  endSession,
  publicClient,
  refreshSession,
  setAuthCookies,
  withAuth
} from "@labgate/web/lib/api/api";
import { z } from "zod";

export const loginFn = createServerFn({ method: "POST" })
  .validator(z.object({ body: loginContract.getBody() }))
  .handler(async ({ data }) => {
    const tokens = await publicClient.call(loginContract).body(data.body).execute();
    setAuthCookies(tokens);
    return { ok: true };
  });

export const refreshFn = createServerFn({ method: "POST" }).handler(async () => {
  await refreshSession();
  return { ok: true };
});

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
  await endSession();
  return { ok: true };
});

export const meFn = createServerFn({ method: "GET" }).handler(async () =>
  withAuth((api) => api.call(getCurrentUserContract).execute())
);

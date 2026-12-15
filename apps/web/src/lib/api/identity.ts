import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  changePasswordContract,
  createUserContract,
  deleteUserContract,
  listUsersContract,
  requestPasswordResetContract,
  updateUserContract,
  verifyOtpAndResetPasswordContract
} from "@labgate/contracts-http/identity";
import { publicClient, withAuth } from "@labgate/web/lib/api/api";

export const listUsersFn = createServerFn({ method: "GET" })
  .validator(listUsersContract.getQuery())
  .handler(({ data }) => withAuth((api) => api.call(listUsersContract).query(data).execute()));

export const createUserFn = createServerFn({ method: "POST" })
  .validator(createUserContract.getBody())
  .handler(({ data }) => withAuth((api) => api.call(createUserContract).body(data).execute()));

export const updateUserFn = createServerFn({ method: "POST" })
  .validator(z.object({ params: updateUserContract.getParams(), body: updateUserContract.getBody() }))
  .handler(({ data }) => withAuth((api) => api.call(updateUserContract).envelope(data).execute()));

export const deleteUserFn = createServerFn({ method: "POST" })
  .validator(deleteUserContract.getParams())
  .handler(({ data }) => withAuth((api) => api.call(deleteUserContract).params(data).execute()));

export const changePasswordFn = createServerFn({ method: "POST" })
  .validator(z.object({ params: changePasswordContract.getParams(), body: changePasswordContract.getBody() }))
  .handler(({ data }) => withAuth((api) => api.call(changePasswordContract).envelope(data).execute()));

export const requestPasswordResetFn = createServerFn({ method: "POST" })
  .validator(requestPasswordResetContract.getBody())
  .handler(({ data }) => publicClient.call(requestPasswordResetContract).body(data).execute());

export const verifyOtpAndResetPasswordFn = createServerFn({ method: "POST" })
  .validator(verifyOtpAndResetPasswordContract.getBody())
  .handler(({ data }) => publicClient.call(verifyOtpAndResetPasswordContract).body(data).execute());

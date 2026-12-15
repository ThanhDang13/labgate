import type { loginContract } from "@labgate/contracts-http/identity";
import type { InferBodyInput } from "@yasa/dsl-http";
import { loginFn, refreshFn, logoutFn, meFn } from "@labgate/web/lib/api/auth/auth";
import { createKeys } from "@labgate/web/lib/tanstack/query-key";
import { mutationOptions, queryOptions } from "@tanstack/react-query";

export const authKeys = createKeys("auth", {
  all: () => [] as const,
  login: () => ["login"] as const,
  refresh: () => ["refresh"] as const,
  logout: () => ["logout"] as const,
  me: () => ["me"] as const
});

export const getMeOptions = () =>
  queryOptions({
    queryKey: authKeys.me(),
    queryFn: () => meFn(),
    staleTime: 5 * 60 * 1000,
    retry: false
  });

export const authMutations = {
  login: () =>
    mutationOptions({
      mutationKey: authKeys.login(),
      mutationFn: (data: { body: InferBodyInput<typeof loginContract> }) => loginFn({ data }),
      meta: {
        successMessage: "Đăng nhập thành công",
        errorMessage: "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.",
        redirectTo: "/",
        invalidatesQuery: [authKeys.me()]
      }
    }),

  refresh: () =>
    mutationOptions({
      mutationKey: authKeys.refresh(),
      mutationFn: () => refreshFn()
    }),

  logout: () =>
    mutationOptions({
      mutationKey: authKeys.logout(),
      mutationFn: () => logoutFn(),
      meta: {
        successMessage: "Đã đăng xuất",
        invalidatesQuery: [authKeys.me()]
      }
    })
};

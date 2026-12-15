import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { client, type HttpClient, type InferResponse } from "@yasa/dsl-http";
import { fetchAdapter } from "@labgate/runtime-http";
import { logoutContract, refreshContract } from "@labgate/contracts-http/identity";
import env from "@labgate/web/lib/config/env.server";

const ACCESS_TOKEN_COOKIE = "access_token";
const REFRESH_TOKEN_COOKIE = "refresh_token";
const REFRESH_TOKEN_TTL = 60 * 60 * 24 * 30;
const cookieOptions = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;

const api = client()
  .adapter(fetchAdapter)
  .baseUrl(env.API_URL)
  .onError((status, error) => {
    throw { status, error };
  });

export const publicClient = api.build();

export function createApiClient(token: string) {
  return api.headers(() => ({ Authorization: `Bearer ${token}` })).build();
}

export function setAuthCookies({ accessToken, refreshToken }: InferResponse<typeof refreshContract>) {
  setCookie(ACCESS_TOKEN_COOKIE, accessToken, cookieOptions);
  setCookie(REFRESH_TOKEN_COOKIE, refreshToken, { ...cookieOptions, maxAge: REFRESH_TOKEN_TTL });
}

export function clearAuthCookies() {
  deleteCookie(ACCESS_TOKEN_COOKIE, { path: "/" });
  deleteCookie(REFRESH_TOKEN_COOKIE, { path: "/" });
}

function isUnauthorized(error: unknown) {
  return typeof error === "object" && error !== null && "status" in error && error.status === 401;
}

export async function refreshSession() {
  const refreshToken = getCookie(REFRESH_TOKEN_COOKIE);
  if (!refreshToken) throw { status: 401, error: { message: "Unauthenticated" } };

  try {
    const tokens = await publicClient.call(refreshContract).body({ refreshToken }).execute();
    setAuthCookies(tokens);
    return createApiClient(tokens.accessToken);
  } catch (error) {
    if (isUnauthorized(error)) clearAuthCookies();
    throw error;
  }
}

export async function endSession() {
  const refreshToken = getCookie(REFRESH_TOKEN_COOKIE);
  try {
    if (refreshToken) await publicClient.call(logoutContract).body({ refreshToken }).execute();
  } finally {
    clearAuthCookies();
  }
}

export async function withAuth<T>(fn: (api: HttpClient) => Promise<T>): Promise<T> {
  const accessToken = getCookie(ACCESS_TOKEN_COOKIE);
  if (!accessToken) return fn(await refreshSession());

  try {
    return await fn(createApiClient(accessToken));
  } catch (error) {
    if (!isUnauthorized(error)) throw error;
    return fn(await refreshSession());
  }
}

export async function* withAuthStream<T>(
  fn: (api: HttpClient) => AsyncGenerator<T>
): AsyncGenerator<T> {
  const accessToken = getCookie(ACCESS_TOKEN_COOKIE);
  yield* fn(accessToken ? createApiClient(accessToken) : await refreshSession());
}

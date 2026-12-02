import { expectTypeOf } from "vitest";
import { identitySource } from "./identity-source";
import type { IdentitySource } from "./contracts";
import type { Identity, IdentityShapeOf, RawOf } from "./types";

// Augment Origins for testing purposes
interface FastifyRequest {
  user?: {
    id: string;
    roles: string[];
  };
}

interface ExpressRequest {
  session?: {
    userId: string;
  };
}

declare module "./types" {
  interface Origins {
    http: {
      raw: FastifyRequest;
      identity: { readonly id: string; readonly roles: readonly string[] };
    };
    session: {
      raw: ExpressRequest;
      identity: { readonly id: string };
    };
  }
}

const httpSource = identitySource("http").read((request) => {
  const user = request.user;
  if (!user || !user.id) {
    return undefined;
  }
  return {
    id: user.id,
    roles: user.roles
  };
});

const sessionSource = identitySource("session").read((request) => {
  const session = request.session;
  if (!session?.userId) {
    return undefined;
  }
  return {
    id: session.userId,
    roles: []
  };
});

expectTypeOf(httpSource).toMatchTypeOf<IdentitySource<"http">>();
expectTypeOf(sessionSource).toMatchTypeOf<IdentitySource<"session">>();

expectTypeOf(httpSource.read).toEqualTypeOf<
  (raw: FastifyRequest) => { readonly id: string; readonly roles: readonly string[] } | undefined
>();
expectTypeOf(sessionSource.read).toEqualTypeOf<
  (raw: ExpressRequest) => { readonly id: string } | undefined
>();

expectTypeOf<RawOf<"http">>().toEqualTypeOf<FastifyRequest>();
expectTypeOf<IdentityShapeOf<"session">>().toEqualTypeOf<{ readonly id: string }>();

expectTypeOf<Identity>().toEqualTypeOf<
  { readonly id: string; readonly roles: readonly string[] } | { readonly id: string }
>();

expectTypeOf(httpSource.kind).toEqualTypeOf<"http">();
expectTypeOf(sessionSource.kind).toEqualTypeOf<"session">();

// @ts-expect-error - "unknown"
identitySource("unknown");

identitySource("session").read(() => ({ id: "1", roles: [] }));

// @ts-expect-error
identitySource("http").read(() => ({ id: "1" }));

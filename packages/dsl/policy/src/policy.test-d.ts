import { expectTypeOf } from "vitest";
import { policy } from "./policy";
import { resolver } from "./resolver";
import { rule } from "./rule";
import type { PayloadInput, Policy } from "./types";

const caller = resolver("caller").subject<{
  id: string;
  roles: readonly string[];
}>();
const profile = resolver("profile").subject<{ banned: boolean }>();
const duplicateId = resolver("duplicate_id").subject<{ id: string }>();
const post = resolver("post")
  .resource<{ authorId: string; locked: boolean }>()
  .payload<{ postId: string }>();

const isOwner = rule("rbac.is_owner")
  .subject<{ id: string }>()
  .resource<{ authorId: string }>()
  .check(({ subject, resource }) => subject.id === resource.authorId);
const isAdmin = rule("rbac.is_admin")
  .subject<{ roles: readonly string[] }>()
  .check(({ subject }) => subject.roles.includes("admin"));

const editPost = policy("post.edit")
  .subject(caller)
  .subject(profile)
  .resource(post)
  .rule(isOwner)
  .build();
const deleteUser = policy("user.delete").subject(caller).rule(isAdmin).build();

expectTypeOf(editPost).toEqualTypeOf<
  Policy<{ authorId: string; locked: boolean }, { postId: string }>
>();
expectTypeOf<PayloadInput<never>>().toEqualTypeOf<unknown>();
expectTypeOf<PayloadInput<{ postId: string }>>().toEqualTypeOf<{
  postId: string;
}>();

// @ts-expect-error each resolver may only be selected once
policy("post.duplicate").subject(caller).subject(caller);

// @ts-expect-error flat subjects cannot contain duplicate keys
policy("post.conflict").subject(caller).subject(duplicateId);

// @ts-expect-error only one resource may be selected
policy("post.two_resources").resource(post).resource(post);

// @ts-expect-error rule resource requirement is not available
policy("user.invalid").subject(caller).rule(isOwner);

// @ts-expect-error build requires a rule
policy("user.incomplete").subject(caller).build();

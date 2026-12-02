import { expectTypeOf } from "vitest";
import { and, not, or } from "./compose";
import { rule } from "./rule";
import type { RuleResourceOf, RuleSubjectOf } from "./types";

const isAdmin = rule("rbac.is_admin")
  .subject<{ roles: readonly string[] }>()
  .check(({ subject }) => subject.roles.includes("admin"));
const isOwner = rule("rbac.is_owner")
  .subject<{ id: string }>()
  .resource<{ authorId: string }>()
  .check(({ subject, resource }) => subject.id === resource.authorId);
const isUnlocked = rule("post.is_unlocked")
  .resource<{ locked: boolean }>()
  .check(({ resource }) => !resource.locked);

const combined = and(isAdmin, isOwner, isUnlocked);
const alternative = or(isAdmin, isOwner);
const inverted = not(isOwner);

expectTypeOf<RuleSubjectOf<typeof combined>>().toMatchTypeOf<{ roles: readonly string[]; id: string }>();
expectTypeOf<RuleResourceOf<typeof combined>>().toMatchTypeOf<{ authorId: string; locked: boolean }>();
expectTypeOf<RuleSubjectOf<typeof alternative>>().toMatchTypeOf<{ roles: readonly string[]; id: string }>();
expectTypeOf<RuleResourceOf<typeof inverted>>().toEqualTypeOf<{ authorId: string }>();

// @ts-expect-error compositions require at least one rule
and();

// @ts-expect-error rule names are namespaced
rule("is_admin");

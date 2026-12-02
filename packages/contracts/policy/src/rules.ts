import { resolver, rule } from "@yasa/dsl-policy";
import { sameId } from "./same-id";

export const Caller = resolver("caller").subject<{
  id: string;
  roles: readonly string[];
  scopes: readonly string[];
}>();

export const hasRole = (role: string) =>
  rule("rbac.has_role")
    .subject<{ roles: readonly string[] }>()
    .check(({ subject }) => subject.roles.includes(role));

export const hasScope = (scope: string) =>
  rule("rbac.has_scope")
    .subject<{ scopes: readonly string[] }>()
    .check(({ subject }) => subject.scopes.includes(scope));

export const isOwner = rule("rbac.is_owner")
  .subject<{ id: string }>()
  .resource<{ authorId: string }>()
  .check(({ subject, resource }) => sameId(subject.id, resource.authorId));

import { expectTypeOf } from "vitest";
import { resolver, type ResolveOf } from "./resolver";
import type { PayloadOf, ResourceValueOf, SubjectValueOf } from "./types";

const caller = resolver("caller").subject<{ id: string; roles: readonly string[] }>();
const post = resolver("post")
  .resource<{ id: string; authorId: string }>()
  .payload<{ postId: string }>();
const currentAccount = resolver("current_account").resource<{ id: string }>();

expectTypeOf<SubjectValueOf<typeof caller>>().toEqualTypeOf<{
  id: string;
  roles: readonly string[];
}>();
expectTypeOf<ResourceValueOf<typeof post>>().toEqualTypeOf<{ id: string; authorId: string }>();
expectTypeOf<PayloadOf<typeof post>>().toEqualTypeOf<{ postId: string }>();
expectTypeOf<PayloadOf<typeof currentAccount>>().toEqualTypeOf<never>();

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type EmptyObject = {};

// @ts-expect-error subject values must declare at least one field
resolver("empty").subject<EmptyObject>();

// @ts-expect-error resource values must declare at least one field
resolver("empty_resource").resource<EmptyObject>();

// @ts-expect-error resolver names cannot contain dots
resolver("post.edit");

// @ts-expect-error resolver names must be lowercase
resolver("Post");

// Dynamic names still require runtime pattern validation.
declare const dynamicName: string;
resolver(dynamicName);

const CallerImplementation = caller.implement();
class CallerResolver extends CallerImplementation {
  override readonly resolve: ResolveOf<typeof caller> = async ({ identity }) => {
    expectTypeOf(identity).toMatchTypeOf<object>();
    return { id: "user-1", roles: ["admin"] };
  };
}

const PostImplementation = post.implement();
class PostResolver extends PostImplementation {
  override readonly resolve: ResolveOf<typeof post> = async ({ identity, payload }) => {
    expectTypeOf(identity).toMatchTypeOf<object>();
    expectTypeOf(payload).toEqualTypeOf<{ postId: string }>();
    return { id: payload.postId, authorId: "user-1" };
  };
}

expectTypeOf<CallerResolver>().toMatchTypeOf<InstanceType<typeof CallerImplementation>>();
expectTypeOf<PostResolver>().toMatchTypeOf<InstanceType<typeof PostImplementation>>();

void CallerResolver;
void PostResolver;
void CallerImplementation;
void PostImplementation;

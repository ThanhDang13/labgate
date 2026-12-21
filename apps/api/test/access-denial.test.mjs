import assert from "node:assert/strict";
import test from "node:test";
import { and, or, policy, policyRuntime, rule, withReasonCode, POLICY_DENIED } from "@yasa/dsl-policy";
import { resolveAccessDenial } from "../src/modules/access-control/application/policies/access-denial-codes.ts";

const evaluate = policyRuntime().build();
const input = { identity: undefined, payload: undefined };
const roleCheck = (ok) => rule("rbac.has_role").check(() => ok);
const hoursCheck = (ok) => rule("internal_grant.operating_hours").check(() => ok);
const hours = (admin, isOpen) =>
  withReasonCode("room.closed_hours", or(roleCheck(admin), hoursCheck(isOpen)));

test("reason code comes from the failed hours group, independent of raw diagnostic names", async () => {
  const p = policy("access.test_hours").rule(hours(false, false)).build();
  const result = await evaluate.evaluate(p, input);
  assert.equal(result.effect, "deny");
  assert.deepEqual(result.failedRules, ["rbac.has_role", "internal_grant.operating_hours"]);
  assert.deepEqual(resolveAccessDenial(result.reasonCode), {
    reasonCode: "room.closed_hours",
    reason: "Ngoài giờ hoạt động của phòng."
  });
  await assert.rejects(evaluate.assert(p, input), (error) =>
    POLICY_DENIED.is(error) && error.params.reasonCode === "room.closed_hours");
});

test("a permitted OR alternative keeps the result allowed and carries no denial code", async () => {
  for (const [name, admin, isOpen] of [
    ["access.test_hours_admin", true, false],
    ["access.test_hours_open", false, true]
  ]) {
    const p = policy(name).rule(hours(admin, isOpen)).build();
    const result = await evaluate.evaluate(p, input);
    assert.equal(result.effect, "allow");
    assert.equal(Object.hasOwn(result, "reasonCode"), false);
  }
});

test("the first labeled failing group in AND wins; required checks remain mandatory", async () => {
  const p = policy("access.test_priority").rule(and(
    withReasonCode("user.inactive", rule("internal_grant.user_active").check(() => false)),
    hours(false, false)
  )).build();
  const result = await evaluate.evaluate(p, input);
  assert.equal(result.effect, "deny");
  assert.equal(result.reasonCode, "user.inactive");
});

test("no code is inferred from a generic role diagnostic", async () => {
  const p = policy("access.test_unknown").rule(roleCheck(false)).build();
  const result = await evaluate.evaluate(p, input);
  assert.deepEqual(resolveAccessDenial(result.reasonCode), {
    reasonCode: null,
    reason: "Yêu cầu vào phòng bị từ chối."
  });
});

test("an unlabeled OR does not promote one of two different branch reasons", async () => {
  const p = policy("access.test_two_alternatives").rule(or(
    withReasonCode("room.inactive", rule("fixture.room_status").check(() => false)),
    withReasonCode("room.closed_hours", rule("fixture.room_hours").check(() => false))
  )).build();
  const result = await evaluate.evaluate(p, input);
  assert.equal(result.effect, "deny");
  assert.equal(result.reasonCode, undefined);
});

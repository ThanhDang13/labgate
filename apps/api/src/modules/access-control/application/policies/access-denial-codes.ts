/**
 * Maps access-denial policy rule names to stable, client-localizable reason codes.
 *
 * Why a mapping + priority instead of using failedRules[0] directly:
 * - policy rule trees compose with or/not, so the first failed rule is an artifact
 *   of evaluation order, not necessarily the semantic reason;
 * - not(...) composites inject synthetic names like "not(...)";
 * - we want codes the client can localize against that are decoupled from policy
 *   internals (renaming a rule must not change the client-visible code).
 *
 * Precedence = policy declaration order (most fundamental check first): if several
 * known rules failed in one denial (e.g. room inactive AND outside hours), the
 * higher-priority code wins. Unknown or composite names resolve to null, and the
 * client falls back to the raw human-readable `reason`.
 *
 * Note on role checks: every hasRole(...) leaf contributes the same opaque name
 * "rbac.has_role" (contracts-policy uses one shared rule name for all roles), so it
 * carries no per-role information and is deliberately NOT mapped. Within
 * InternalGrantAccessPolicy it never fails alone - a student denial always also
 * carries internal_grant.not_restricted and an instructor denial carries
 * internal_grant.instructor_manages_room / internal_grant.explicit_access - so the
 * co-occurring specific rule decides the code. If a policy change ever makes
 * "rbac.has_role" the sole failure, the code resolves to null by design.
 */
const DENIAL_CODE_BY_RULE: ReadonlyArray<{ readonly rule: string; readonly code: string }> = [
  { rule: "internal_grant.device_ownership", code: "device.not_owned" },
  { rule: "internal_grant.device_active", code: "device.inactive" },
  { rule: "internal_grant.room_active", code: "room.inactive" },
  { rule: "internal_grant.operating_hours", code: "room.closed_hours" },
  { rule: "internal_grant.not_restricted", code: "room.no_access" },
  { rule: "internal_grant.instructor_manages_room", code: "room.no_access" },
  { rule: "internal_grant.explicit_access", code: "room.no_access" }
];

export function resolveAccessDenialCode(failedRules: readonly string[]): string | null {
  for (const entry of DENIAL_CODE_BY_RULE) {
    if (failedRules.includes(entry.rule)) {
      return entry.code;
    }
  }

  return null;
}

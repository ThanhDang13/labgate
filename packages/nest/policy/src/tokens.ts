import { Inject } from "@nestjs/common";

export const EVALUATOR = Symbol("EVALUATOR");
export const POLICY_OPTIONS = Symbol("POLICY_OPTIONS");
export const POLICY_CONTEXT = Symbol("POLICY_CONTEXT");
export const AUTHORIZE = Symbol("AUTHORIZE");
export const SCOPE = Symbol("SCOPE");
export const POLICY_MARKER = Symbol("POLICY_MARKER");

export const ContextStore = () => Inject(POLICY_CONTEXT);

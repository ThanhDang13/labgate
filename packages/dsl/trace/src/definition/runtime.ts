import { TraceContext } from "../types";

export interface TraceRuntime {
  current(): TraceContext;
}

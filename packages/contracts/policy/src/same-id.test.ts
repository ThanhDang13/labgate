import { describe, expect, it } from "vitest";
import { sameId } from "./same-id";

describe("sameId", () => {
  it("never matches nullish identifiers", () => {
    expect(sameId(undefined, undefined)).toBe(false);
    expect(sameId(null, null)).toBe(false);
    expect(sameId(undefined, "id")).toBe(false);
  });

  it("uses strict equality for present identifiers", () => {
    expect(sameId("id", "id")).toBe(true);
    expect(sameId<unknown>("1", 1)).toBe(false);
  });
});

import assert from "node:assert/strict";
import test from "node:test";
import { matchesDisplaySearch, personLabel, shortReference } from "../src/lib/display-identity.ts";

const id = "018fc438-93f1-7ce2-87e3-1197150f3a4d";

test("person name and student code take precedence over a technical identifier", () => {
  assert.equal(personLabel({ fullname: " Nguyễn An ", studentId: "SV-016" }, id), "Nguyễn An");
  assert.equal(personLabel({ fullname: "", studentId: "SV-016" }, id), "SV-016");
  assert.equal(personLabel(null, id), "Tài khoản …150F3A4D");
  assert.equal(shortReference(id), "…150F3A4D");
});

test("search accepts Vietnamese names without accents, student codes, and exact identifiers", () => {
  assert.equal(matchesDisplaySearch("doan", "Đoàn An", id), true);
  assert.equal(matchesDisplaySearch("sv-016", "SV-016", null), true);
  assert.equal(matchesDisplaySearch(id.toUpperCase(), "Nguyễn An", id), true);
  assert.equal(matchesDisplaySearch("khong-khop", null, "Nguyễn An"), false);
});

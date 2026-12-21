import assert from "node:assert/strict";
import test from "node:test";
import { getAccessLogReason } from "../src/lib/access-log-reason.ts";

test("a known reason code wins over stale raw policy diagnostics", () => {
  const denied = { decision: "DENIED", reason: "Policy denied: failed rules" };
  const cases = [
    ["device.not_owned", "Thiết bị không thuộc tài khoản này."],
    ["device.inactive", "Thiết bị không còn hoạt động."],
    ["user.inactive", "Tài khoản đã ngừng hoạt động."],
    ["room.inactive", "Phòng không ở trạng thái hoạt động."],
    ["room.closed_hours", "Ngoài giờ hoạt động của phòng."],
    ["room.no_access", "Tài khoản chưa có quyền vào phòng."]
  ];
  for (const [reasonCode, label] of cases) {
    assert.equal(getAccessLogReason({ ...denied, reasonCode }), label);
  }
});

test("old logs without a code do not guess a reason or dump the PBAC trace", () => {
  assert.equal(getAccessLogReason({ decision: "DENIED", reasonCode: null, reason: "Policy denied: raw" }), "Yêu cầu vào phòng bị từ chối.");
  assert.equal(getAccessLogReason({ decision: "DENIED", reasonCode: "other", reason: "Ghi chú từ API." }), "Ghi chú từ API.");
  assert.equal(getAccessLogReason({ decision: "GRANTED", reason: null }), "Không có ghi chú bổ sung");
});

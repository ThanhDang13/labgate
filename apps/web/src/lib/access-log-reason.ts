const ACCESS_DENIAL_LABELS = new Map([
  ["device.not_owned", "Thiết bị không thuộc tài khoản này."],
  ["device.inactive", "Thiết bị không còn hoạt động."],
  ["user.inactive", "Tài khoản đã ngừng hoạt động."],
  ["room.inactive", "Phòng không ở trạng thái hoạt động."],
  ["room.closed_hours", "Ngoài giờ hoạt động của phòng."],
  ["room.no_access", "Tài khoản chưa có quyền vào phòng."]
]);

export function getAccessLogReason(log: {
  decision: string;
  reasonCode?: string | null;
  reason?: string | null;
}): string {
  if (log.decision === "DENIED") {
    const label = log.reasonCode ? ACCESS_DENIAL_LABELS.get(log.reasonCode) : undefined;
    if (label) return label;
    // Old rows with no code may still contain the raw PBAC trace. Don't guess its cause.
    if (!log.reason?.trim() || log.reason.startsWith("Policy denied:")) {
      return "Yêu cầu vào phòng bị từ chối.";
    }
  }

  return log.reason?.trim() || "Không có ghi chú bổ sung";
}

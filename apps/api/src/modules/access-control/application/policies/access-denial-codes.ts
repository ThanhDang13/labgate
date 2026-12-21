const ACCESS_DENIAL_LABELS = new Map([
  ["device.not_owned", "Thiết bị không thuộc tài khoản này."],
  ["user.inactive", "Tài khoản đã ngừng hoạt động."],
  ["device.inactive", "Thiết bị không còn hoạt động."],
  ["room.inactive", "Phòng không ở trạng thái hoạt động."],
  ["room.closed_hours", "Ngoài giờ hoạt động của phòng."],
  ["room.no_access", "Tài khoản chưa có quyền vào phòng."]
]);

export function resolveAccessDenial(reasonCode?: string): { reasonCode: string | null; reason: string } {
  return {
    reasonCode: reasonCode ?? null,
    reason: (reasonCode && ACCESS_DENIAL_LABELS.get(reasonCode)) || "Yêu cầu vào phòng bị từ chối."
  };
}

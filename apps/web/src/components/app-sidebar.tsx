import { Link, useLocation } from "@tanstack/react-router";
import {
  FileText,
  FlaskConical,
  KeyRound,
  LayoutGrid,
  Scan,
  Settings,
  Users
} from "lucide-react";

const destinations = [
  { name: "Bảng điều khiển", to: "/", icon: LayoutGrid, adminOnly: false },
  { name: "Phòng thực hành", to: "/rooms", icon: FlaskConical, adminOnly: false },
  { name: "Đầu đọc", to: "/readers", icon: Scan, adminOnly: true },
  { name: "Yêu cầu mở khóa", to: "/devices/unlock-requests", icon: KeyRound, adminOnly: true },
  { name: "Nhật ký thiết bị", to: "/devices/audit-logs", icon: FileText, adminOnly: true },
  { name: "Người dùng", to: "/users", icon: Users, adminOnly: true },
  { name: "Tài khoản", to: "/settings", icon: Settings, adminOnly: false }
] as const;

export function AppSidebar({ admin }: { admin: boolean }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const isActiveRoute = (to: string) =>
    to === "/" ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <nav className="lg-nav" aria-label="Điều hướng chính">
      <ul>
        {destinations
          .filter(({ adminOnly }) => admin || !adminOnly)
          .map(({ name, to, icon: Icon }) => {
            const active = isActiveRoute(to);
            return (
              <li key={to} data-active={active || undefined}>
                <Link
                  to={to}
                  className={active ? "lg-box" : undefined}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon aria-hidden="true" />
                  <span className="whitespace-nowrap">{name}</span>
                </Link>
              </li>
            );
          })}
      </ul>
      <span className="lg-rail" aria-hidden="true" />
    </nav>
  );
}

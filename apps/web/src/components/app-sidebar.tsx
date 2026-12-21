import { Link, useLocation } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import {
  DoorOpen,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  ScanLine,
  ScrollText,
  ShieldCheck,
  UserRound,
  Users
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar
} from "@yasa/react-ui/components/ui/sidebar";
import { authMutations } from "@labgate/web/lib/tanstack/options/auth";

const navigationGroups = [
  {
    name: "Tổng quan",
    destinations: [{ name: "Bảng điều khiển", to: "/", icon: LayoutDashboard, adminOnly: false }]
  },
  {
    name: "Kiểm soát ra vào",
    destinations: [
      { name: "Phòng thực hành", to: "/rooms", icon: DoorOpen, adminOnly: false },
      { name: "Đầu đọc", to: "/readers", icon: ScanLine, adminOnly: true }
    ]
  },
  {
    name: "Vận hành thiết bị",
    destinations: [
      { name: "Yêu cầu mở khóa", to: "/devices/unlock-requests", icon: ShieldCheck, adminOnly: true },
      { name: "Nhật ký thiết bị", to: "/devices/audit-logs", icon: ScrollText, adminOnly: true }
    ]
  },
  {
    name: "Quản trị",
    destinations: [
      { name: "Người dùng", to: "/users", icon: Users, adminOnly: true },
      { name: "Tài khoản", to: "/settings", icon: UserRound, adminOnly: false }
    ]
  }
] as const;

export function AppSidebar({ admin }: { admin: boolean }) {
  const { setOpenMobile } = useSidebar();
  const pathname = useLocation({ select: (location) => location.pathname });
  const logout = useMutation(authMutations.logout());
  const isActiveRoute = (to: string) =>
    to === "/" ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-sidebar-border border-b px-3 py-4 group-data-[collapsible=icon]:px-2">
        <SidebarMenuButton asChild size="lg">
          <Link to="/" onClick={() => setOpenMobile(false)}>
            <span className="bg-primary text-primary-foreground grid size-8 shrink-0 place-items-center rounded-lg shadow-sm">
              <FlaskConical className="size-4" />
            </span>
            <span className="text-base font-semibold tracking-tight group-data-[collapsible=icon]:sr-only">LabGate</span>
          </Link>
        </SidebarMenuButton>
      </SidebarHeader>
      <SidebarContent className="gap-1 px-2 py-3">
        {navigationGroups.map(({ name: groupName, destinations }) => {
          const visibleDestinations = destinations.filter(({ adminOnly }) => admin || !adminOnly);
          if (!visibleDestinations.length) return null;
          return (
            <SidebarGroup key={groupName} className="py-2 group-data-[collapsible=icon]:px-0">
              <SidebarGroupLabel className="px-2 text-[11px] font-semibold tracking-wider uppercase">
                {groupName}
              </SidebarGroupLabel>
              <SidebarMenu className="gap-1">
                {visibleDestinations.map(({ name, icon: Icon, to }) => (
                  <SidebarMenuItem key={to}>
                    <SidebarMenuButton
                      asChild
                      tooltip={name}
                      isActive={isActiveRoute(to)}
                    >
                      <Link to={to} onClick={() => setOpenMobile(false)}>
                        <Icon />
                        <span className="group-data-[collapsible=icon]:sr-only">{name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenuButton
          tooltip="Đăng xuất"
          disabled={logout.isPending}
          onClick={() =>
            logout.mutate(undefined, { onSettled: () => window.location.replace("/login") })
          }
        >
          <LogOut />
          <span className="group-data-[collapsible=icon]:sr-only">Đăng xuất</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}

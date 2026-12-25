import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { ChevronDown, LogOut, Settings } from "lucide-react";
import { Button } from "@yasa/react-ui/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@yasa/react-ui/components/ui/dropdown-menu";
import { Logo } from "@labgate/web/components/logo";
import { authMutations } from "@labgate/web/lib/tanstack/options/auth";

export function AppHeader({ name }: { name: string }) {
  const logout = useMutation(authMutations.logout());

  return (
    <header className="lg-top">
      <Link to="/">
        <Logo />
      </Link>
      <span className="lg-ticks" aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => (
          <i key={index} style={{ animationDelay: `${index * 0.18}s` }} />
        ))}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            <span className="max-w-40 truncate">{name}</span>
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem asChild>
            <Link to="/settings">
              <Settings />
              Tài khoản
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={logout.isPending}
            onSelect={() =>
              logout.mutate(undefined, { onSettled: () => window.location.replace("/login") })
            }
          >
            <LogOut />
            Đăng xuất
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="lg-rail" aria-hidden="true" />
    </header>
  );
}

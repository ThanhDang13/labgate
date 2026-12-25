import type { ReactNode } from "react";
import { AuthConsole } from "@labgate/web/components/auth-console";
import { Logo } from "@labgate/web/components/logo";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lg-auth dark">
      <div className="lg-frame">
        <header className="lg-header">
          <Logo />
          <span className="lg-leds" aria-hidden="true" />
          <span className="lg-speaker" aria-hidden="true" />
        </header>

        <AuthConsole />

        <main className="lg-panel">{children}</main>
      </div>
    </div>
  );
}

export function AuthTitle({ children }: { children: ReactNode }) {
  return (
    <div className="lg-title">
      <h1>{children}</h1>
    </div>
  );
}

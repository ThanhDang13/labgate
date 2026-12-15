import type { ReactNode } from "react";
import { GalleryVerticalEnd } from "lucide-react";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <span className="flex items-center gap-2 font-medium">
            <span className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <GalleryVerticalEnd className="size-4" />
            </span>
            LabGate
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">{children}</div>
        </div>
      </div>

      <div className="bg-muted relative hidden overflow-hidden lg:block">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 800 800"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M40 0H0V40"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
            </pattern>
            <linearGradient id="glow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="800" height="800" fill="url(#grid)" className="text-foreground" />
          <circle cx="600" cy="200" r="260" fill="url(#glow)" className="text-primary" />
          <circle cx="180" cy="640" r="200" fill="url(#glow)" className="text-primary" />

          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-primary"
            opacity="0.5"
          >
            <circle cx="400" cy="400" r="120" />
            <circle cx="400" cy="400" r="200" strokeOpacity="0.5" />
            <circle cx="400" cy="400" r="280" strokeOpacity="0.25" />
            <path d="M400 330v140M330 400h140" />
          </g>
        </svg>
      </div>
    </div>
  );
}

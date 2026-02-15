import { ReactNode } from "react";

export function MobileShell({ children }: { children: ReactNode }) {
  return (
    <div className="nusa-pattern min-h-dvh">
      <div className="mx-auto max-w-mobile min-h-dvh bg-nusa-cream/70 backdrop-blur-[2px]">
        <div className="relative">
          <div className="pointer-events-none absolute inset-x-0 -top-10 h-48 opacity-70">
            <div className="h-full w-full bg-[url('/visual/nusa-hero.svg')] bg-cover bg-center" aria-hidden="true" />
          </div>
          <div className="px-4 pt-4 pb-24">{children}</div>
        </div>
      </div>
    </div>
  );
}

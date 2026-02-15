"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function BottomNav({ role }: { role?: "siswa" | "guru" | "admin" }) {
  const pathname = usePathname();
  const base = [
    { href: "/", label: "Beranda" },
    { href: "/borrow/new", label: "Pinjam" },
    { href: "/notifications", label: "Notifikasi" },
    { href: "/profile", label: "Profil" },
  ];

  const tabs = role === "admin" ? [{ href: "/admin/dashboard", label: "Dashboard" }, ...base] : base;
  const shown = role === "admin" ? tabs.slice(0, 4) : tabs;

  return (
    <div className="fixed bottom-0 left-0 right-0">
      <div className="mx-auto max-w-mobile">
        <nav className="m-3 overflow-hidden rounded-2xl border bg-white/80 backdrop-blur shadow-soft">
          <div className="h-1 w-full bg-gradient-to-r from-nusa-teal/50 via-nusa-sand/60 to-nusa-indigo/45" aria-hidden="true" />
          <ul className="grid grid-cols-4">
            {shown.map((t) => {
              const active = pathname === t.href;
              return (
                <li key={t.href} className="px-1 py-2">
                  <Link
                    href={t.href}
                    className={[
                      "flex flex-col items-center gap-1 rounded-xl py-2 text-xs",
                      active ? "bg-nusa-teal/15 text-nusa-indigo" : "text-nusa-indigo/70",
                    ].join(" ")}
                  >
                    <span className="font-medium">{t.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}

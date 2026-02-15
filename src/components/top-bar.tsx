import Link from "next/link";

export function TopBar({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="nusa-archipelago rounded-2xl border bg-white/75 p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold tracking-wide text-nusa-indigo/75">
            PinjamNusa • Nusantara
          </div>
          <h1 className="mt-1 text-xl font-semibold text-nusa-indigo">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-nusa-indigo/70">{subtitle}</p>}
        </div>
        {right ?? (
          <Link
            href="/notifications"
            className="rounded-2xl bg-nusa-teal/12 px-3 py-2 text-xs font-medium text-nusa-indigo"
          >
            Notif
          </Link>
        )}
      </div>
    </div>
  );
}

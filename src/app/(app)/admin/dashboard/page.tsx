import { supabaseServer } from "@/lib/supabase/server";
import { TopBar } from "@/components/top-bar";
import { StatusBadge } from "@/components/status-badge";
import Link from "next/link";

type TopItem = { name: string; n: number };

function formatDateID(d: Date) {
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
}

function toISODateUTC(d: Date) {
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default async function AdminDashboardPage() {
  const supabase = await supabaseServer();

  const now = new Date();
  const todayISO = toISODateUTC(now);
  const todayPretty = formatDateID(now);

  // KPI: Pending hari ini
  const { count: pendingToday } = await supabase
    .from("loan_requests")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending_guru")
    .gte("created_at", `${todayISO}T00:00:00Z`);

  // KPI: Total transaksi (last 30 days as a reasonable dashboard window)
  const last30 = new Date(now);
  last30.setDate(last30.getDate() - 30);

  const { count: totalLast30 } = await supabase
    .from("loan_requests")
    .select("*", { count: "exact", head: true })
    .gte("created_at", last30.toISOString());

  // Recent transactions (mobile-friendly)
  const { data: recent } = await supabase
    .from("loan_requests")
    .select("id,status,created_at,start_date,due_date,item:items(name)")
    .order("created_at", { ascending: false })
    .limit(15);

  // Overdue (computed by due_date + status)
  const overdueCount =
    recent?.filter((r: any) => {
      const due = new Date(r.due_date);
      const overdue = now > due && !["returned", "rejected", "cancelled"].includes(r.status);
      return overdue;
    }).length ?? 0;

  // Top borrowed items (quick + cheap)
  const { data: allLoans } = await supabase
    .from("loan_requests")
    .select("item_id, items(name)")
    .limit(400);

  const freq = new Map<string, TopItem>();
  allLoans?.forEach((r: any) => {
    const name = r.items?.name ?? "Unknown";
    const key = r.item_id as string;
    const cur = freq.get(key) ?? { name, n: 0 };
    cur.n += 1;
    freq.set(key, cur);
  });

  const top = Array.from(freq.values()).sort((a, b) => b.n - a.n).slice(0, 5);

  return (
    <div>
      <div className="mb-4">
        <TopBar
          title="Dashboard Admin"
          subtitle="Monitoring transaksi, status, dan ringkasan aktivitas."
          right={
            <span className="rounded-2xl border bg-white/60 px-3 py-2 text-xs font-medium text-nusa-indigo/80">
              {todayPretty}
            </span>
          }
        />
      </div>

      {/* KPI CARDS */}
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border bg-white/85 p-4 shadow-soft">
            <div className="text-[11px] tracking-wide text-nusa-indigo/60">PENDING HARI INI</div>
            <div className="mt-1 text-2xl font-semibold text-nusa-indigo">{pendingToday ?? 0}</div>
            <div className="mt-1 text-xs text-nusa-indigo/60">Butuh review guru/admin.</div>
          </div>

          <div className="rounded-2xl border bg-white/85 p-4 shadow-soft">
            <div className="text-[11px] tracking-wide text-nusa-indigo/60">OVERDUE</div>
            <div className="mt-1 text-2xl font-semibold text-nusa-indigo">{overdueCount}</div>
            <div className="mt-1 text-xs text-nusa-indigo/60">Dari transaksi terbaru.</div>
          </div>
        </div>

        <div className="rounded-2xl border bg-white/85 p-4 shadow-soft">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] tracking-wide text-nusa-indigo/60">TOTAL 30 HARI TERAKHIR</div>
              <div className="mt-1 text-2xl font-semibold text-nusa-indigo">{totalLast30 ?? 0}</div>
              <div className="mt-1 text-xs text-nusa-indigo/60">
                Indikator aktivitas peminjaman (rolling 30 hari).
              </div>
            </div>

            <div className="rounded-2xl bg-nusa-teal/10 px-3 py-2 text-xs font-medium text-nusa-indigo">
              <div className="text-[11px] text-nusa-indigo/60">Aksi cepat</div>
              <div className="mt-1 grid gap-1">
                <Link className="text-xs underline decoration-nusa-indigo/30" href="/admin/items">
                  Kelola Barang
                </Link>
                <Link className="text-xs underline decoration-nusa-indigo/30" href="/admin/users">
                  Kelola User
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TOP ITEMS */}
      <div className="mt-4 rounded-2xl border bg-white/85 p-4 shadow-soft">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-nusa-indigo">Barang Terpopuler</div>
            <div className="mt-1 text-xs text-nusa-indigo/60">Paling sering dipinjam (dari sample data).</div>
          </div>
          <span className="rounded-xl bg-nusa-sand/70 px-3 py-1 text-xs font-medium text-nusa-indigo">
            Top {top.length || 0}
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {top.length === 0 && <div className="text-sm text-nusa-indigo/70">Belum ada data.</div>}

          {top.map((t) => (
            <div key={`${t.name}-${t.n}`} className="flex items-center justify-between rounded-2xl border bg-white/60 px-4 py-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-nusa-indigo">{t.name}</div>
                <div className="mt-0.5 text-[11px] text-nusa-indigo/55">Frekuensi peminjaman</div>
              </div>
              <div className="shrink-0 rounded-xl bg-nusa-indigo/10 px-3 py-1 text-xs font-semibold text-nusa-indigo">
                {t.n}×
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RECENT TRANSACTIONS */}
      <div className="mt-4">
        <div className="mb-2 flex items-end justify-between">
          <div>
            <div className="text-sm font-semibold text-nusa-indigo">Transaksi Terbaru</div>
            <div className="mt-1 text-xs text-nusa-indigo/60">Tampilan ringkas untuk mobile.</div>
          </div>
        </div>

        <div className="space-y-3">
          {recent?.map((r: any) => {
            const due = new Date(r.due_date);
            const overdue = now > due && !["returned", "rejected", "cancelled"].includes(r.status);

            return (
              <div key={r.id} className="rounded-2xl border bg-white/85 p-4 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-nusa-indigo">{r.item?.name ?? "-"}</div>
                    <div className="mt-1 text-xs text-nusa-indigo/60">
                      {r.start_date} → {r.due_date}
                    </div>
                    <div className="mt-2 text-[11px] text-nusa-indigo/50">
                      Dibuat:{" "}
                      {r.created_at
                        ? new Date(r.created_at).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "-"}
                    </div>
                  </div>

                  <StatusBadge status={r.status} overdue={overdue} />
                </div>

                {overdue && (
                  <div className="mt-3 rounded-2xl bg-nusa-terracotta/10 px-4 py-2 text-xs text-nusa-terracotta">
                    ⚠️ Melewati tanggal kembali. Prioritaskan follow-up.
                  </div>
                )}
              </div>
            );
          })}

          {(!recent || recent.length === 0) && (
            <div className="rounded-2xl border bg-white/75 p-4 text-sm text-nusa-indigo/70">
              Belum ada transaksi.
            </div>
          )}
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-nusa-indigo/50">
        PinjamNusa • Admin Monitoring
      </p>
    </div>
  );
}

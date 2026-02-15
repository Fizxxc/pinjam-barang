import { supabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import RequestActions from "./request-actions";
import { TopBar } from "@/components/top-bar";

export default async function RequestsPage() {
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  const role = (profile?.role as "siswa" | "guru" | "admin") ?? "siswa";

  const { data: rows, error } = await supabase
    .from("loan_requests")
    .select("id,status,start_date,due_date,created_at,item:items(name)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return (
      <div className="rounded-2xl border bg-white/80 p-4 text-sm text-nusa-terracotta">
        Gagal memuat: {error.message}
      </div>
    );
  }

  const today = new Date();

  return (
    <div>
      <div className="mb-3">
        <TopBar
          title={role === "guru" ? "Inbox Permintaan" : "Riwayat Peminjaman"}
          subtitle={role === "guru" ? "Setujui/tolak permintaan yang ditugaskan ke kamu." : "Pantau status peminjaman kamu."}
        />
      </div>

      <div className="space-y-3">
        {rows?.map((r) => {
          const due = new Date(r.due_date);
          const overdue = today > due && !["returned", "rejected", "cancelled"].includes(r.status);
          return (
            <div key={r.id} className="rounded-2xl border bg-white/80 p-4 shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-nusa-indigo">{(r.item as any)?.name}</div>
                  <div className="mt-1 text-xs text-nusa-indigo/65">
                    {r.start_date} → {r.due_date}
                  </div>
                </div>
                <StatusBadge status={r.status} overdue={overdue} />
              </div>

              <RequestActions role={role} requestId={r.id} status={r.status} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

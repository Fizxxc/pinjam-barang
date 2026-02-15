"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

type Profile = {
  id: string;
  full_name: string | null;
  role: "siswa" | "guru" | "admin";
  is_active: boolean;
};

export default function AdminUsersPage() {
  const [rows, setRows] = useState<Profile[]>([]);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    const supabase = supabaseBrowser();
    const { data, error } = await supabase
      .from("profiles")
      .select("id,full_name,role,is_active,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return setErr(error.message);
    setRows((data ?? []) as any);
  }

  useEffect(() => { load(); }, []);

  async function setRole(id: string, role: Profile["role"]) {
    setErr(null);
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("profiles").update({ role }).eq("id", id);
    if (error) return setErr(error.message);
    await load();
  }

  async function toggleActive(id: string, is_active: boolean) {
    setErr(null);
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("profiles").update({ is_active: !is_active }).eq("id", id);
    if (error) return setErr(error.message);
    await load();
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-nusa-indigo">Kelola User</h1>
      {err && <div className="mt-3 rounded-xl bg-nusa-terracotta/10 p-3 text-sm text-nusa-terracotta">{err}</div>}

      <div className="mt-4 space-y-3">
        {rows.map((u) => (
          <div key={u.id} className="rounded-2xl border bg-white/80 p-4 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-nusa-indigo">{u.full_name || "(tanpa nama)"}</div>
                <div className="mt-1 text-[11px] text-nusa-indigo/55">{u.id}</div>
              </div>
              <button onClick={() => toggleActive(u.id, u.is_active)} className="rounded-xl bg-nusa-sand/70 px-3 py-1 text-xs text-nusa-indigo">
                {u.is_active ? "Aktif" : "Nonaktif"}
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {(["siswa","guru","admin"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRole(u.id, r)}
                  className={[
                    "rounded-2xl px-3 py-2 text-xs font-medium",
                    u.role === r ? "bg-nusa-teal/15 text-nusa-indigo" : "bg-white/60 text-nusa-indigo/70 border",
                  ].join(" ")}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

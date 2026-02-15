"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { TopBar } from "@/components/top-bar";

type Notif = {
  id: string;
  title: string;
  body: string | null;
  created_at: string;
  is_read: boolean;
};

export default function NotificationsPage() {
  const [rows, setRows] = useState<Notif[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const supabase = supabaseBrowser();
    async function load() {
      setErr(null);
      const { data, error } = await supabase
        .from("notifications")
        .select("id,title,body,created_at,is_read")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) setErr(error.message);
      setRows((data ?? []) as any);
    }
    load();
  }, []);

  async function markRead(id: string) {
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    if (error) return setErr(error.message);
    setRows((r) => r.map((x) => (x.id === id ? { ...x, is_read: true } : x)));
  }

  return (
    <div>
      <div className="mb-3">
        <TopBar title="Notifikasi" subtitle="Update status & pesan penting." right={null} />
      </div>

      {err && <div className="rounded-xl bg-nusa-terracotta/10 p-3 text-sm text-nusa-terracotta">{err}</div>}

      <div className="mt-2 space-y-3">
        {rows.map((n) => (
          <button
            key={n.id}
            onClick={() => markRead(n.id)}
            className={[
              "w-full text-left rounded-2xl border p-4 shadow-soft",
              n.is_read ? "bg-white/60" : "bg-white/85",
            ].join(" ")}
          >
            <div className="font-semibold text-nusa-indigo">{n.title}</div>
            {n.body && <div className="mt-1 text-sm text-nusa-indigo/70">{n.body}</div>}
            <div className="mt-2 text-xs text-nusa-indigo/50">{new Date(n.created_at).toLocaleString("id-ID")}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

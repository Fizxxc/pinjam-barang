"use client";

import { supabaseBrowser } from "@/lib/supabase/client";
import { useState } from "react";

export default function RequestActions({
  role,
  requestId,
  status,
}: {
  role: "siswa" | "guru" | "admin";
  requestId: string;
  status: string;
}) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function act(fn: () => Promise<void>) {
    setLoading(true);
    setMsg(null);
    try {
      await fn();
      setMsg("Berhasil.");
      window.location.reload();
    } catch (e: any) {
      setMsg(e?.message ?? "Gagal.");
    } finally {
      setLoading(false);
    }
  }

  if (role === "siswa" && status === "pending_guru") {
    return (
      <div className="mt-3">
        <button
          disabled={loading}
          onClick={() =>
            act(async () => {
              const supabase = supabaseBrowser();
              const { error } = await supabase.rpc("rpc_cancel_loan", { p_loan_id: requestId });
              if (error) throw error;
            })
          }
          className="w-full rounded-2xl border bg-white/70 px-4 py-2 text-sm font-medium text-nusa-terracotta"
        >
          Batalkan
        </button>
        {msg && <div className="mt-2 text-xs text-nusa-indigo/70">{msg}</div>}
      </div>
    );
  }

  if ((role === "guru" || role === "admin") && status === "pending_guru") {
    return (
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          disabled={loading}
          onClick={() =>
            act(async () => {
              const supabase = supabaseBrowser();
              const { error } = await supabase.rpc("rpc_decide_loan", {
                p_loan_id: requestId,
                p_decision: "approve",
                p_note: null,
              });
              if (error) throw error;
            })
          }
          className="rounded-2xl bg-nusa-teal/15 px-4 py-2 text-sm font-medium text-nusa-indigo"
        >
          Setujui
        </button>
        <button
          disabled={loading}
          onClick={() =>
            act(async () => {
              const supabase = supabaseBrowser();
              const { error } = await supabase.rpc("rpc_decide_loan", {
                p_loan_id: requestId,
                p_decision: "reject",
                p_note: null,
              });
              if (error) throw error;
            })
          }
          className="rounded-2xl bg-nusa-terracotta/10 px-4 py-2 text-sm font-medium text-nusa-terracotta"
        >
          Tolak
        </button>
        {msg && <div className="col-span-2 mt-1 text-xs text-nusa-indigo/70">{msg}</div>}
      </div>
    );
  }

  if ((role === "guru" || role === "admin") && status === "approved") {
    return (
      <div className="mt-3">
        <button
          disabled={loading}
          onClick={() =>
            act(async () => {
              const supabase = supabaseBrowser();
              const { error } = await supabase.rpc("rpc_mark_borrowed", { p_loan_id: requestId });
              if (error) throw error;
            })
          }
          className="w-full rounded-2xl bg-nusa-indigo/10 px-4 py-2 text-sm font-medium text-nusa-indigo"
        >
          Tandai: Barang Diambil
        </button>
        {msg && <div className="mt-2 text-xs text-nusa-indigo/70">{msg}</div>}
      </div>
    );
  }

  if ((role === "guru" || role === "admin") && (status === "borrowed" || status === "overdue")) {
    return (
      <div className="mt-3">
        <button
          disabled={loading}
          onClick={() =>
            act(async () => {
              const supabase = supabaseBrowser();
              const { error } = await supabase.rpc("rpc_mark_returned", { p_loan_id: requestId });
              if (error) throw error;
            })
          }
          className="w-full rounded-2xl bg-nusa-teal/10 px-4 py-2 text-sm font-medium text-nusa-indigo"
        >
          Tandai: Dikembalikan
        </button>
        {msg && <div className="mt-2 text-xs text-nusa-indigo/70">{msg}</div>}
      </div>
    );
  }

  return null;
}

"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { TopBar } from "@/components/top-bar";

export default function NewBorrowPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const itemId = sp.get("item") ?? "";

  const [startDate, setStartDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    if (!itemId) return setErr("Pilih barang dari katalog terlebih dahulu.");
    if (!startDate || !dueDate) return setErr("Tanggal pinjam dan kembali wajib diisi.");

    const supabase = supabaseBrowser();
    const { error } = await supabase.rpc("rpc_submit_loan", {
      p_item_id: itemId,
      p_start_date: startDate,
      p_due_date: dueDate,
      p_note: note || null,
    });

    if (error) return setErr(error.message);
    router.push("/requests");
  }

  return (
    <div>
      <div className="mb-3">
        <TopBar title="Ajukan Peminjaman" subtitle="Lengkapi tanggal pinjam dan kembali." />
      </div>

      <form onSubmit={submit} className="space-y-3">
        <div className="rounded-2xl border bg-white/70 px-4 py-3 text-xs text-nusa-indigo/70">
          ID Barang: <span className="font-medium text-nusa-indigo">{itemId || "(belum dipilih)"}</span>
        </div>

        <input type="date" className="w-full rounded-2xl border bg-white/80 px-4 py-3" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <input type="date" className="w-full rounded-2xl border bg-white/80 px-4 py-3" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />

        <textarea className="w-full rounded-2xl border bg-white/80 px-4 py-3" placeholder="Catatan (opsional)" value={note} onChange={(e) => setNote(e.target.value)} />

        {err && <div className="rounded-xl bg-nusa-terracotta/10 p-3 text-sm text-nusa-terracotta">{err}</div>}

        <button className="w-full rounded-2xl bg-gradient-to-r from-nusa-teal/80 to-nusa-indigo/70 px-4 py-3 font-medium text-white shadow-soft">
          Kirim Pengajuan
        </button>
      </form>
    </div>
  );
}

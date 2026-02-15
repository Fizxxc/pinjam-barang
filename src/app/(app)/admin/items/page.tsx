"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

type Item = {
  id: string;
  name: string;
  location: string | null;
  stock_total: number;
  stock_available: number;
  max_borrow_days: number;
  is_active: boolean;
};

export default function AdminItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [stockTotal, setStockTotal] = useState(1);
  const [maxDays, setMaxDays] = useState(3);

  async function load() {
    const supabase = supabaseBrowser();
    const { data, error } = await supabase
      .from("items")
      .select("id,name,location,stock_total,stock_available,max_borrow_days,is_active,created_at")
      .order("created_at", { ascending: false });

    if (error) return setErr(error.message);
    setItems((data ?? []) as any);
  }

  useEffect(() => { load(); }, []);

  async function createItem() {
    setErr(null);
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("items").insert({
      name,
      location: location || null,
      stock_total: stockTotal,
      stock_available: stockTotal,
      max_borrow_days: maxDays,
      is_active: true,
    });
    if (error) return setErr(error.message);
    setName(""); setLocation(""); setStockTotal(1); setMaxDays(3);
    await load();
  }

  async function toggleActive(id: string, is_active: boolean) {
    const supabase = supabaseBrowser();
    const { error } = await supabase.from("items").update({ is_active: !is_active }).eq("id", id);
    if (error) return setErr(error.message);
    await load();
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-nusa-indigo">Kelola Barang</h1>

      <div className="mt-4 rounded-2xl border bg-white/80 p-4 shadow-soft">
        <div className="text-sm font-semibold text-nusa-indigo">Tambah Barang</div>
        <div className="mt-3 space-y-2">
          <input className="w-full rounded-2xl border bg-white/80 px-4 py-3" placeholder="Nama barang" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="w-full rounded-2xl border bg-white/80 px-4 py-3" placeholder="Lokasi (opsional)" value={location} onChange={(e) => setLocation(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <input className="w-full rounded-2xl border bg-white/80 px-4 py-3" type="number" min={0} value={stockTotal} onChange={(e) => setStockTotal(Number(e.target.value))} />
            <input className="w-full rounded-2xl border bg-white/80 px-4 py-3" type="number" min={1} max={30} value={maxDays} onChange={(e) => setMaxDays(Number(e.target.value))} />
          </div>
          <button onClick={createItem} className="w-full rounded-2xl bg-nusa-teal/15 px-4 py-3 font-medium text-nusa-indigo">
            Simpan
          </button>
          {err && <div className="rounded-xl bg-nusa-terracotta/10 p-3 text-sm text-nusa-terracotta">{err}</div>}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {items.map((it) => (
          <div key={it.id} className="rounded-2xl border bg-white/80 p-4 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-nusa-indigo">{it.name}</div>
                <div className="mt-1 text-xs text-nusa-indigo/65">{it.location ?? "Lokasi belum diatur"}</div>
              </div>
              <button onClick={() => toggleActive(it.id, it.is_active)} className="rounded-xl bg-nusa-sand/70 px-3 py-1 text-xs text-nusa-indigo">
                {it.is_active ? "Aktif" : "Nonaktif"}
              </button>
            </div>
            <div className="mt-2 text-xs text-nusa-indigo/70">
              Stok: {it.stock_available}/{it.stock_total} • Maks {it.max_borrow_days} hari
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

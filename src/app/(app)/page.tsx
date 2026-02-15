import { supabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ItemCard } from "@/components/item-card";
import { TopBar } from "@/components/top-bar";

export default async function HomePage() {
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: items, error } = await supabase
    .from("items")
    .select("id,name,location,stock_available,max_borrow_days")
    .eq("is_active", true)
    .order("name");

  if (error) {
    return (
      <div className="rounded-2xl border bg-white/80 p-4 text-sm text-nusa-terracotta">
        Gagal memuat katalog: {error.message}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3">
        <TopBar title="Katalog Barang" subtitle="Pilih barang yang ingin kamu pinjam." />
      </div>

      <div className="space-y-3">
        {items?.map((it) => (
          <ItemCard
            key={it.id}
            id={it.id}
            name={it.name}
            location={it.location}
            stockAvailable={it.stock_available}
            maxBorrowDays={it.max_borrow_days}
          />
        ))}
      </div>
    </div>
  );
}

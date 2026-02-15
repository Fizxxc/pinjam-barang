import Link from "next/link";

export function ItemCard({
  id,
  name,
  location,
  stockAvailable,
  maxBorrowDays,
}: {
  id: string;
  name: string;
  location: string | null;
  stockAvailable: number;
  maxBorrowDays: number;
}) {
  return (
    <div className="rounded-2xl border bg-white/80 p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-base font-semibold text-nusa-indigo">{name}</div>
          <div className="mt-1 text-xs text-nusa-indigo/65">
            {location ?? "Lokasi belum diatur"} • Maks {maxBorrowDays} hari
          </div>
        </div>
        <div className="rounded-xl bg-nusa-sand/60 px-3 py-1 text-xs text-nusa-indigo">
          Stok: {stockAvailable}
        </div>
      </div>

      <Link
        href={`/borrow/new?item=${id}`}
        className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-nusa-teal/15 px-4 py-2 text-sm font-medium text-nusa-indigo"
      >
        Ajukan Pinjam
      </Link>
    </div>
  );
}

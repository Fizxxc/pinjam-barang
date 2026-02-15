import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="nusa-pattern min-h-dvh">
      <div className="mx-auto max-w-mobile min-h-dvh px-4 py-8">
        <div className="overflow-hidden rounded-2xl border bg-white/75 shadow-soft">
          <div className="relative h-52">
            <div className="absolute inset-0 bg-[url('/visual/nusa-hero.svg')] bg-cover bg-center" aria-hidden="true" />
            <div className="absolute inset-0 bg-gradient-to-t from-white/85 via-white/10 to-white/5" aria-hidden="true" />
            <div className="relative p-5">
              <div className="inline-flex items-center rounded-full bg-nusa-teal/12 px-3 py-1 text-xs font-medium text-nusa-indigo">
                PinjamNusa • Nusantara
              </div>
              <h1 className="mt-3 text-2xl font-semibold text-nusa-indigo">Peminjaman Barang Sekolah</h1>
              <p className="mt-2 text-sm text-nusa-indigo/70">
                Alur rapi, notifikasi ke guru penanggung jawab, dan monitoring admin yang jelas—dengan nuansa Indonesia yang hangat.
              </p>
            </div>
          </div>

          <div className="p-5">
            <div className="grid gap-3">
              <div className="rounded-2xl border bg-white/70 p-4">
                <div className="text-sm font-semibold text-nusa-indigo">🎓 Siswa</div>
                <div className="mt-1 text-sm text-nusa-indigo/70">Cari barang, ajukan pinjam, pantau status.</div>
              </div>
              <div className="rounded-2xl border bg-white/70 p-4">
                <div className="text-sm font-semibold text-nusa-indigo">👩‍🏫 Guru</div>
                <div className="mt-1 text-sm text-nusa-indigo/70">Terima notifikasi, approve/reject permintaan.</div>
              </div>
              <div className="rounded-2xl border bg-white/70 p-4">
                <div className="text-sm font-semibold text-nusa-indigo">🛡️ Admin</div>
                <div className="mt-1 text-sm text-nusa-indigo/70">Atur barang, user, dan monitoring transaksi.</div>
              </div>
            </div>

            <div className="mt-5 grid gap-2">
              <Link
                href="/auth/login"
                className="w-full rounded-2xl bg-gradient-to-r from-nusa-teal/80 to-nusa-indigo/70 px-4 py-3 text-center font-medium text-white shadow-soft"
              >
                Masuk
              </Link>
              <Link
                href="/auth/register"
                className="w-full rounded-2xl border bg-white/70 px-4 py-3 text-center font-medium text-nusa-indigo"
              >
                Daftar
              </Link>
            </div>

            <p className="mt-4 text-center text-xs text-nusa-indigo/55">
              Visual Nusantara: motif batik lembut & siluet kepulauan (stilized).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

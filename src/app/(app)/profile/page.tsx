import { supabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { TopBar } from "@/components/top-bar";

function roleLabel(role?: string) {
  switch (role) {
    case "admin":
      return "Admin";
    case "guru":
      return "Guru";
    default:
      return "Siswa";
  }
}

function roleStyle(role?: string) {
  switch (role) {
    case "admin":
      return "bg-nusa-indigo/10 text-nusa-indigo border-nusa-indigo/20";
    case "guru":
      return "bg-nusa-teal/10 text-nusa-indigo border-nusa-teal/20";
    default:
      return "bg-nusa-sand/60 text-nusa-indigo border-nusa-sand/60";
  }
}

export default async function ProfilePage() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, is_active, created_at")
    .eq("id", user.id)
    .single();

  const fullName = profile?.full_name || "Tanpa Nama";
  const role = profile?.role ?? "siswa";

  async function signOut() {
    "use server";
    const supabase = await supabaseServer();
    await supabase.auth.signOut();
    redirect("/auth/login");
  }

  return (
    <div>
      <div className="mb-4">
        <TopBar
          title="Profil"
          subtitle="Informasi akun & akses kamu di PinjamNusa."
        />
      </div>

      {/* PROFILE CARD */}
      <div className="rounded-2xl border bg-white/85 p-5 shadow-soft">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-nusa-teal/25 via-nusa-sand/40 to-nusa-indigo/20 text-nusa-indigo">
            <span className="text-lg font-semibold">
              {fullName.charAt(0).toUpperCase()}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="truncate text-lg font-semibold text-nusa-indigo">
                {fullName}
              </h2>

              <span
                className={[
                  "rounded-xl border px-3 py-1 text-xs font-medium",
                  roleStyle(role),
                ].join(" ")}
              >
                {roleLabel(role)}
              </span>
            </div>

            <p className="mt-1 truncate text-sm text-nusa-indigo/60">
              {user.email}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="my-4 h-px bg-gradient-to-r from-transparent via-nusa-indigo/10 to-transparent" />

        {/* ACCOUNT META INFO */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          {/* Status */}
          <div className="space-y-1">
            <div className="text-xs tracking-wide text-nusa-indigo/60">
              STATUS AKUN
            </div>
            <div className="flex items-center gap-2 font-medium text-nusa-indigo">
              <span
                className={[
                  "h-2.5 w-2.5 rounded-full",
                  profile?.is_active === false
                    ? "bg-nusa-terracotta"
                    : "bg-nusa-teal",
                ].join(" ")}
              />
              {profile?.is_active === false ? "Nonaktif" : "Aktif"}
            </div>
          </div>

          {/* Joined */}
          <div className="space-y-1 text-right">
            <div className="text-xs tracking-wide text-nusa-indigo/60">
              BERGABUNG
            </div>
            <div className="font-medium text-nusa-indigo">
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })
                : "-"}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link
            href="/requests"
            className="rounded-2xl border bg-white/70 px-4 py-3 text-center text-sm font-medium text-nusa-indigo"
          >
            Riwayat
          </Link>

          <Link
            href="/notifications"
            className="rounded-2xl bg-nusa-teal/12 px-4 py-3 text-center text-sm font-medium text-nusa-indigo"
          >
            Notifikasi
          </Link>
        </div>

        {role === "admin" && (
          <Link
            href="/admin/dashboard"
            className="mt-3 inline-flex w-full items-center justify-center rounded-2xl bg-nusa-indigo/10 px-4 py-3 text-sm font-semibold text-nusa-indigo"
          >
            Dashboard Admin
          </Link>
        )}
      </div>

      {/* DANGER ZONE */}
      <div className="mt-5 rounded-2xl border bg-white/80 p-4 shadow-soft">
        <div className="text-sm font-semibold text-nusa-indigo">
          Kelola Akun
        </div>
        <p className="mt-1 text-sm text-nusa-indigo/60">
          Keluar dari sesi ini jika menggunakan perangkat bersama.
        </p>

        <form action={signOut} className="mt-4">
          <button className="w-full rounded-2xl border bg-white/70 px-4 py-3 font-semibold text-nusa-terracotta transition hover:bg-nusa-terracotta/10">
            Keluar
          </button>
        </form>
      </div>

      <p className="mt-5 text-center text-xs text-nusa-indigo/50">
        PinjamNusa • Nusantara Edition
      </p>
    </div>
  );
}

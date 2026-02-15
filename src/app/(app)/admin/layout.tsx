import { supabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") redirect("/");

  return (
    <div>
      <div className="mb-4 rounded-2xl border bg-white/80 p-3 shadow-soft">
        <div className="flex items-center justify-between">
          <div className="font-semibold text-nusa-indigo">Admin</div>
          <Link href="/" className="text-xs text-nusa-indigo/70">Kembali</Link>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <Link className="rounded-2xl bg-nusa-teal/10 px-3 py-2 text-center text-xs font-medium text-nusa-indigo" href="/admin/dashboard">Dashboard</Link>
          <Link className="rounded-2xl bg-nusa-indigo/10 px-3 py-2 text-center text-xs font-medium text-nusa-indigo" href="/admin/items">Barang</Link>
          <Link className="rounded-2xl bg-nusa-sand/70 px-3 py-2 text-center text-xs font-medium text-nusa-indigo" href="/admin/users">User</Link>
        </div>
      </div>
      {children}
    </div>
  );
}

import { MobileShell } from "@/components/mobile-shell";
import { BottomNav } from "@/components/bottom-nav";
import { supabaseServer } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  let role: "siswa" | "guru" | "admin" | undefined;
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    role = (profile?.role as any) ?? undefined;
  }

  return (
    <MobileShell>
      {children}
      <BottomNav role={role} />
    </MobileShell>
  );
}

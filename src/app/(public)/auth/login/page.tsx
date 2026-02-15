"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setErr(error.message);
    router.push("/");
  }

  return (
    <div className="nusa-pattern min-h-dvh">
      <div className="mx-auto max-w-mobile min-h-dvh px-4 py-8">
        <div className="mb-4 overflow-hidden rounded-2xl border bg-white/70 shadow-soft">
          <div className="h-32 bg-[url('/visual/nusa-hero.svg')] bg-cover bg-center" aria-hidden="true"></div>
          <div className="px-4 py-3">
            <div className="text-xs font-semibold tracking-wide text-nusa-indigo/75">Nusantara • Sekolah</div>
            <div className="text-sm text-nusa-indigo/70">Budaya rapi, pinjam tertib.</div>
          </div>
        </div>
        <h1 className="text-xl font-semibold text-nusa-indigo">Masuk</h1>
        <p className="mt-1 text-sm text-nusa-indigo/70">Selamat datang di PinjamNusa.</p>

        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <input
            className="w-full rounded-2xl border bg-white/80 px-4 py-3"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <input
            className="w-full rounded-2xl border bg-white/80 px-4 py-3"
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          {err && (
            <div className="rounded-xl bg-nusa-terracotta/10 p-3 text-sm text-nusa-terracotta">
              {err}
            </div>
          )}
          <button className="w-full rounded-2xl bg-gradient-to-r from-nusa-teal/80 to-nusa-indigo/70 px-4 py-3 font-medium text-white shadow-soft">
            Masuk
          </button>

          <button
            type="button"
            onClick={() => router.push("/auth/register")}
            className="w-full rounded-2xl border bg-white/70 px-4 py-3 font-medium text-nusa-indigo"
          >
            Buat akun baru
          </button>
        </form>
      </div>
    </div>
  );
}

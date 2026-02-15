# PinjamNusa (Mobile-only)

Next.js (App Router) + TypeScript + Tailwind + Supabase (Auth + Postgres + RLS + Realtime)

## Setup
1) Buat project Supabase.
2) Jalankan SQL pada `supabase/schema.sql` (Supabase SQL Editor).
3) Aktifkan Realtime untuk tabel `notifications`.
4) Salin `.env.example` jadi `.env.local` dan isi:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY

## Jalankan
```bash
npm install
npm run dev
```

## Admin pertama
Register dulu sebagai user biasa, lalu ubah `profiles.role` menjadi `admin` via Table Editor Supabase.

## Catatan
- Mutasi status & stok dilakukan via RPC (`rpc_*`) agar atomic dan aman.
- UI dibatasi max-width 430px (mobile-only).

import "@/styles/globals.css";

export const metadata = {
  title: "PinjamNusa",
  description: "Aplikasi peminjaman barang sekolah (mobile-only)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}

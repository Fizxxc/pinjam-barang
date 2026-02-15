export function StatusBadge({ status, overdue }: { status: string; overdue?: boolean }) {
  const s = overdue && (status === "borrowed" || status === "approved") ? "overdue" : status;

  const map: Record<string, string> = {
    pending_guru: "bg-amber-500/10 text-amber-700",
    approved: "bg-green-600/10 text-green-700",
    rejected: "bg-red-600/10 text-red-700",
    borrowed: "bg-blue-600/10 text-blue-700",
    returned: "bg-gray-600/10 text-gray-700",
    overdue: "bg-nusa-terracotta/15 text-nusa-terracotta",
    cancelled: "bg-gray-600/10 text-gray-700",
  };

  return (
    <span className={`inline-flex rounded-xl px-3 py-1 text-xs font-medium ${map[s] ?? "bg-gray-600/10 text-gray-700"}`}>
      {label(s)}
    </span>
  );
}

function label(status: string) {
  switch (status) {
    case "pending_guru": return "Menunggu Guru";
    case "approved": return "Disetujui";
    case "rejected": return "Ditolak";
    case "borrowed": return "Dipinjam";
    case "returned": return "Dikembalikan";
    case "overdue": return "Terlambat";
    case "cancelled": return "Dibatalkan";
    default: return status;
  }
}

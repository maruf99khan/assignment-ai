export default function BookingStatusBadge({ status }) {
  const map = {
    confirmed: { label: "Confirmed", className: "bg-emerald-100 text-emerald-800" },
    cancelled: { label: "Cancelled", className: "bg-red-100 text-red-700" },
  };
  const s = map[status] || map.confirmed;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.className}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {s.label}
    </span>
  );
}

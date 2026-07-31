import { initials } from "../../utils/format";

const PALETTE = [
  "bg-flame/15 text-flame-deep",
  "bg-emerald-100 text-emerald-800",
  "bg-indigo-100 text-indigo-700",
  "bg-amber-100 text-amber-800",
  "bg-rose-100 text-rose-700",
  "bg-teal-100 text-teal-800",
];

export default function Avatar({ name = "", photoURL, size = 36, className = "" }) {
  const style = { width: size, height: size };
  const color = PALETTE[(name?.length || 0) % PALETTE.length];

  if (photoURL) {
    return (
      <img
        src={photoURL}
        alt={name}
        style={style}
        className={`shrink-0 rounded-full object-cover ring-1 ring-ink/10 ${className}`}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <span
      style={style}
      className={`flex shrink-0 items-center justify-center rounded-full text-xs font-semibold ${color} ${className}`}
      aria-hidden
    >
      {initials(name) || "?"}
    </span>
  );
}

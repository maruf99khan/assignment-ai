export default function StatCard({ icon: Icon, label, value, sub, tone = "default" }) {
  const tones = {
    default: "text-ink",
    flame: "text-flame",
    green: "text-emerald-600",
  };
  return (
    <div className="rounded-xl border border-ink/8 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-faint">{label}</p>
        <Icon size={17} className={`${tones[tone]} opacity-80`} aria-hidden />
      </div>
      <p className={`mt-2 font-display text-2xl font-semibold tabular-nums sm:text-3xl ${tones[tone]}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-ink-faint">{sub}</p>}
    </div>
  );
}

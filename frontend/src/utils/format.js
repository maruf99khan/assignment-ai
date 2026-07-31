export function formatMoney(amount) {
  if (amount === 0) return "Free";
  return `৳${Number(amount).toLocaleString("en-IN")}`;
}

export function formatDate(iso, { month = "short", day = "numeric", year = "numeric" } = {}) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", { month, day, year });
}

export function formatDateFull(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateTime(iso, time) {
  const date = formatDateFull(iso);
  return time ? `${date} · ${time}` : date;
}

export function formatRelative(iso) {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

export function isUpcoming(dateIso) {
  return new Date(dateIso).getTime() > Date.now();
}

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function slugify(text = "") {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export const CATEGORY_COLORS = {
  Music: "bg-rose-100 text-rose-800",
  Conference: "bg-indigo-100 text-indigo-800",
  Workshop: "bg-amber-100 text-amber-800",
  Tech: "bg-sky-100 text-sky-800",
  "Food & Drink": "bg-orange-100 text-orange-800",
  "Sports & Fitness": "bg-emerald-100 text-emerald-800",
  "Art & Culture": "bg-purple-100 text-purple-800",
  Community: "bg-teal-100 text-teal-800",
  Networking: "bg-blue-100 text-blue-800",
  Entertainment: "bg-fuchsia-100 text-fuchsia-800",
};

export function categoryColor(category) {
  return CATEGORY_COLORS[category] || "bg-stone-100 text-stone-700";
}

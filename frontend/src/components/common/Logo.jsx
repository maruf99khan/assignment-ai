import { Link } from "react-router-dom";

export default function Logo({ dark = false, size = "md" }) {
  const textClass = dark ? "text-paper" : "text-ink";
  const fontClass = size === "lg" ? "text-2xl" : "text-xl";
  return (
    <Link to="/" className={`flex items-center gap-2.5 ${textClass}`} aria-label="Happening — home">
      <svg width={size === "lg" ? 34 : 28} height={size === "lg" ? 34 : 28} viewBox="0 0 32 32" aria-hidden>
        <rect x="2" y="6" width="28" height="20" rx="3" fill="#E4572E" />
        <circle cx="16" cy="16" r="4.5" fill="#FAF6F0" />
        <circle cx="16" cy="16" r="2.5" fill="#E4572E" />
        <path d="M2 13h6M2 19h6M24 13h6M24 19h6" stroke="#FAF6F0" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className={`${fontClass} font-display font-semibold tracking-tight`}>
        Happening
      </span>
    </Link>
  );
}

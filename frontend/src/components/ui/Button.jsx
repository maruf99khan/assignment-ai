import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-flame text-white hover:bg-flame-deep active:bg-flame-dark disabled:bg-flame/60 shadow-sm",
  secondary:
    "bg-ink text-paper hover:bg-ink/90 active:bg-ink/80 disabled:bg-ink/50",
  outline:
    "border border-ink/20 bg-transparent text-ink hover:border-ink/40 hover:bg-ink/[.03] disabled:opacity-50",
  ghost: "text-ink-soft hover:text-ink hover:bg-ink/5 disabled:opacity-50",
  danger:
    "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 disabled:bg-red-600/50 shadow-sm",
};

const SIZES = {
  sm: "px-3 py-1.5 text-sm gap-1.5",
  md: "px-4 py-2.5 text-sm gap-2",
  lg: "px-6 py-3 text-base gap-2",
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  className = "",
  children,
  disabled,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-150
        disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

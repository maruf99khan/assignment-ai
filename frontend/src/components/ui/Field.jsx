import { useId } from "react";

export default function Field({ label, hint, error, required, children, className = "" }) {
  const id = useId();
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-ink">
          {label} {required && <span className="text-flame" aria-hidden>*</span>}
        </label>
      )}
      {children({ id, describedBy: hint || error ? `${id}-help` : undefined })}
      {(hint || error) && (
        <p id={`${id}-help`} className={`text-xs ${error ? "text-red-600" : "text-ink-faint"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

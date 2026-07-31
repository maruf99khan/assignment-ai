const baseInput =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint transition-colors duration-150 focus:outline-none focus:border-flame focus:ring-2 focus:ring-flame/25";

export function Input({ error, className = "", ...props }) {
  return <input className={`${baseInput} ${error ? "border-red-400" : "border-ink/15"} ${className}`} {...props} />;
}

export function Select({ error, className = "", children, ...props }) {
  return (
    <select className={`${baseInput} ${error ? "border-red-400" : "border-ink/15"} appearance-none pr-8 bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20stroke%3D%22%2357534E%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%222%22%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.75rem_center]" ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Textarea({ error, className = "", ...props }) {
  return (
    <textarea className={`${baseInput} min-h-[120px] resize-y ${error ? "border-red-400" : "border-ink/15"} ${className}`} {...props} />
  );
}

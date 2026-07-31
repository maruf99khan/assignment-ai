import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function PageHeader({ eyebrow, title, description, action, breadcrumb }) {
  return (
    <div className="border-b border-ink/8 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {breadcrumb && (
          <nav className="mb-3 flex items-center gap-1.5 text-xs text-ink-faint" aria-label="Breadcrumb">
            <Link to="/" className="transition-colors hover:text-ink">Home</Link>
            {breadcrumb.map((b, i) => (
              <span key={b.to || b.label} className="flex items-center gap-1.5">
                <ChevronRight size={12} />
                {b.to ? (
                  <Link to={b.to} className="transition-colors hover:text-ink">{b.label}</Link>
                ) : (
                  <span className="text-ink-soft" aria-current="page">{b.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="animate-fade-up">
            {eyebrow && (
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-flame">{eyebrow}</p>
            )}
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
            {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">{description}</p>}
          </div>
          {action && <div className="animate-fade-up">{action}</div>}
        </div>
      </div>
    </div>
  );
}

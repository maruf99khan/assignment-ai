import { Link } from "react-router-dom";
import { Mail, MapPin, Clock, Twitter, Github, Linkedin, Instagram } from "lucide-react";
import Logo from "./Logo";

const EXPLORE = [
  { label: "Browse events", to: "/events" },
  { label: "Music nights", to: "/events?category=Music" },
  { label: "Workshops", to: "/events?category=Workshop" },
  { label: "Tech & conferences", to: "/events?category=Tech" },
];

const COMPANY = [
  { label: "About us", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Sign in", to: "/login" },
  { label: "Create account", to: "/register" },
];

export default function Footer() {
  return (
    <footer className="bg-ink-dark text-paper/80">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo dark />
            <p className="max-w-xs text-sm leading-relaxed text-paper/60">
              Happening connects people with the events around them — live music, workshops, talks and
              community gatherings across Bangladesh.
            </p>
            <div className="flex gap-2">
              {[
                { icon: Twitter, label: "Twitter" },
                { icon: Instagram, label: "Instagram" },
                { icon: Github, label: "GitHub" },
                { icon: Linkedin, label: "LinkedIn" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label={label}
                  className="rounded-lg border border-paper/10 p-2 text-paper/60 transition-colors hover:border-paper/30 hover:text-paper"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-paper">Explore</h3>
            <ul className="mt-4 space-y-2.5">
              {EXPLORE.map((l) => (
                <li key={l.to + l.label}>
                  <Link to={l.to} className="text-sm text-paper/60 transition-colors hover:text-paper">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-paper">Company</h3>
            <ul className="mt-4 space-y-2.5">
              {COMPANY.map((l) => (
                <li key={l.to + l.label}>
                  <Link to={l.to} className="text-sm text-paper/60 transition-colors hover:text-paper">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-paper">Get in touch</h3>
            <ul className="mt-4 space-y-3 text-sm text-paper/60">
              <li className="flex items-start gap-2.5">
                <Mail size={16} className="mt-0.5 shrink-0 text-flame" />
                hello@happening.dev
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-flame" />
                House 27, Road 4, Banani, Dhaka 1213
              </li>
              <li className="flex items-start gap-2.5">
                <Clock size={16} className="mt-0.5 shrink-0 text-flame" />
                Sun–Thu, 10am – 6pm
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-paper/10 pt-6 text-xs text-paper/40 sm:flex-row">
          <p>© {new Date().getFullYear()} Happening. Built for CSE-3532, IIUC.</p>
          <p>Made with care in Chattogram.</p>
        </div>
      </div>
    </footer>
  );
}

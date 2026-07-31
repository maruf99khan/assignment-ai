import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Ticket,
  Star,
  UserRound,
  LogOut,
  CalendarDays,
  Users,
  Mail,
  BarChart3,
  ShieldCheck,
  Home,
} from "lucide-react";
import Avatar from "../components/ui/Avatar";
import { useAuth } from "../context/AuthContext";

const USER_NAV = [
  { to: "/dashboard", label: "My bookings", icon: Ticket, end: true },
  { to: "/dashboard/reviews", label: "My reviews", icon: Star },
  { to: "/dashboard/profile", label: "Profile", icon: UserRound },
];

const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: BarChart3, end: true },
  { to: "/admin/events", label: "Events", icon: CalendarDays },
  { to: "/admin/bookings", label: "Bookings", icon: Ticket },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/messages", label: "Messages", icon: Mail },
];

export default function DashboardLayout() {
  const { profile, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const nav = isAdmin ? ADMIN_NAV : USER_NAV;

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
      isActive ? "bg-ink text-paper" : "text-ink-soft hover:bg-ink/5 hover:text-ink"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-paper md:flex-row">
      {/* Sidebar — fixed on desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-ink/8 bg-white md:flex md:min-h-screen md:sticky md:top-0">
        <div className="border-b border-ink/8 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={18} className="text-flame" aria-hidden />
            <span className="font-display text-lg font-semibold">
              {isAdmin ? "Admin panel" : "Dashboard"}
            </span>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              <item.icon size={17} aria-hidden />
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/" className={linkClass} aria-label="Back to the public site">
            <Home size={17} aria-hidden />
            Back to site
          </NavLink>
        </nav>
        <div className="border-t border-ink/8 p-4">
          <div className="flex items-center gap-3">
            <Avatar name={profile?.name} photoURL={profile?.photoURL} size={36} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{profile?.name}</p>
              <p className="truncate text-xs text-ink-faint">{profile?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-ink/10 px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:border-ink/25 hover:text-ink"
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar + horizontal nav */}
      <div className="sticky top-0 z-30 border-b border-ink/8 bg-white/95 backdrop-blur md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <ShieldCheck size={17} className="text-flame" />
            <span className="font-display text-base font-semibold">{isAdmin ? "Admin panel" : "Dashboard"}</span>
          </div>
          <Avatar name={profile?.name} photoURL={profile?.photoURL} size={30} />
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2.5" aria-label="Dashboard mobile">
          <NavLink
            to="/"
            className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium bg-paper-dark text-ink-soft"
            aria-label="Back to the public site"
          >
            <Home size={14} /> Back to site
          </NavLink>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive ? "bg-ink text-paper" : "bg-paper-dark text-ink-soft"
                }`
              }
            >
              <item.icon size={14} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

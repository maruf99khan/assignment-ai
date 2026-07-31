import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  CalendarDays,
  Users,
  Ticket,
  CircleDollarSign,
  Star,
} from "lucide-react";
import { analyticsService } from "../../services";
import { useFetch } from "../../hooks/useFetch";
import StatCard from "../../components/common/StatCard";
import { Skeleton } from "../../components/ui/Skeleton";
import ErrorState from "../../components/ui/ErrorState";
import Avatar from "../../components/ui/Avatar";
import BookingStatusBadge from "../../components/common/BookingStatusBadge";
import { formatMoney, formatRelative } from "../../utils/format";

const PIE_COLORS = ["#E4572E", "#221D18", "#D9A441", "#4C7C6B", "#8B5E3C", "#5B7C99", "#9B6BB8", "#C2555E", "#6B8E23", "#A3762F"];

export default function AdminOverview() {
  const { data, loading, error, refetch } = useFetch(() => analyticsService.overview(), []);

  if (loading) return <OverviewSkeleton />;
  if (error || !data) return <ErrorState error={error || new Error("The analytics feed returned no data.")} onRetry={refetch} />;

  const { kpis, categoryStats, bookingsByMonth, topEvents, recentBookings } = data;

  const pieData = categoryStats.map((c) => ({
    name: c._id,
    value: c.count,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-ink-soft">Live numbers from every event, booking and review on the platform.</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard icon={CalendarDays} label="Events" value={kpis.totalEvents} tone="flame" />
        <StatCard icon={Ticket} label="Bookings" value={kpis.totalBookings} sub={`${kpis.confirmedBookings} confirmed`} />
        <StatCard icon={CircleDollarSign} label="Revenue" value={formatMoney(kpis.revenue)} tone="green" />
        <StatCard icon={Users} label="Members" value={kpis.totalUsers} />
        <StatCard icon={Star} label="Avg rating" value={kpis.avgRating ? `${kpis.avgRating} / 5` : "—"} sub={`${kpis.totalReviews} reviews`} />
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-ink/8 bg-white p-5 shadow-soft lg:col-span-3">
          <h2 className="text-sm font-semibold text-ink">Bookings per month</h2>
          <p className="text-xs text-ink-faint">Last 6 months · confirmed bookings</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={bookingsByMonth} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="bookingsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E4572E" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#E4572E" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE2D3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#A8A29E" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#A8A29E" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  formatter={(value) => [`${value} bookings`, "Bookings"]}
                  contentStyle={{ borderRadius: 12, border: "1px solid #EAE2D3", fontSize: 13 }}
                />
                <Area type="monotone" dataKey="bookings" stroke="#E4572E" strokeWidth={2.5} fill="url(#bookingsFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-ink/8 bg-white p-5 shadow-soft lg:col-span-2">
          <h2 className="text-sm font-semibold text-ink">Events by category</h2>
          <p className="text-xs text-ink-faint">Share of the catalogue</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #EAE2D3", fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
            {pieData.slice(0, 5).map((c, i) => (
              <li key={c.name} className="flex items-center gap-1.5 text-xs text-ink-soft">
                <span className="size-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                {c.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Top events + recent bookings */}
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-ink/8 bg-white p-5 shadow-soft lg:col-span-2">
          <h2 className="text-sm font-semibold text-ink">Top events by tickets</h2>
          <p className="text-xs text-ink-faint">Confirmed bookings only</p>
          {topEvents.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-faint">No bookings yet.</p>
          ) : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topEvents} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE2D3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "#A8A29E" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="title"
                    width={110}
                    tick={{ fontSize: 11, fill: "#57534E" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (v.length > 16 ? `${v.slice(0, 16)}…` : v)}
                  />
                  <Tooltip
                    formatter={(value, name) => [value, name === "tickets" ? "Tickets" : "Revenue"]}
                    contentStyle={{ borderRadius: 12, border: "1px solid #EAE2D3", fontSize: 13 }}
                  />
                  <Bar dataKey="tickets" fill="#E4572E" radius={[0, 6, 6, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-ink/8 bg-white p-5 shadow-soft lg:col-span-3">
          <h2 className="text-sm font-semibold text-ink">Recent bookings</h2>
          <p className="text-xs text-ink-faint">Newest activity across all events</p>
          {recentBookings.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-faint">No bookings yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-ink/6">
              {recentBookings.map((b) => (
                <li key={b._id} className="flex items-center gap-3 py-3">
                  <Avatar name={b.user?.name} photoURL={b.user?.photoURL} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {b.user?.name} <span className="font-normal text-ink-faint">booked</span> {b.event?.title}
                    </p>
                    <p className="truncate text-xs text-ink-faint">
                      {b.quantity} ticket{b.quantity > 1 && "s"} · {b.event?.city} · {formatRelative(b.createdAt)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold">{formatMoney(b.totalPrice)}</span>
                  <BookingStatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-8">
      <div>
        <Skeleton className="h-7 w-40" />
        <Skeleton className="mt-2 h-4 w-72" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <Skeleton className="h-80 lg:col-span-3" />
        <Skeleton className="h-80 lg:col-span-2" />
      </div>
    </div>
  );
}

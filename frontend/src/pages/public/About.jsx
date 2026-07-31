import { Link } from "react-router-dom";
import { Compass, Handshake, ShieldCheck, ArrowRight } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { useFetch } from "../../hooks/useFetch";
import { eventService, reviewService } from "../../services";

const VALUES = [
  {
    icon: Compass,
    title: "Discovery first",
    text: "We believe a great city is measured by what happens in it. Our job is to surface the events worth leaving the house for — clearly, honestly and on time.",
  },
  {
    icon: Handshake,
    title: "Trust between strangers",
    text: "Every booking is protected by real capacity limits, and every review comes from a confirmed attendee. What you read is what actually happened.",
  },
  {
    icon: ShieldCheck,
    title: "Small organizers, big reach",
    text: "From a 20-seat watercolor class to a 1,000-person festival, we treat every organizer the same: clear tools, fair fees and a platform that works on a phone.",
  },
];

const TIMELINE = [
  {
    period: "2024",
    title: "The idea",
    text: "Born at a small music venue in Chattogram when three friends realized half the city's gigs were only advertised on Facebook group walls.",
  },
  {
    period: "2025",
    title: "First listings",
    text: "We launched with 12 events and a spreadsheet of organizers. The first month, 340 people booked tickets through us.",
  },
  {
    period: "2026",
    title: "Where we are now",
    text: "Happening today lists events across Dhaka, Chattogram and Cox's Bazar — with live booking, reviews and an analytics suite for organizers.",
  },
];

export default function About() {
  const { data: eventsData } = useFetch(() => eventService.list({ limit: 1 }), []);
  const { data: reviews } = useFetch(() => reviewService.latest(3), []);
  const { data: cities } = useFetch(() => eventService.cities(), []);

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Our story"
        title="We're building the city's event calendar — together"
        description="Happening started with a simple frustration: great events were everywhere, but nobody could find them. We set out to fix that."
        breadcrumb={[{ label: "About" }]}
      />

      {/* Story + numbers */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-5 text-[15px] leading-relaxed text-ink-soft">
            <p>
              Every weekend, hundreds of events happen across Bangladeshi cities — concerts, meetups,
              workshops, festivals, charity drives. Most of them are announced on scattered social
              media pages and found by luck. That's where Happening comes in.
            </p>
            <p>
              We're a discovery and booking platform: organizers list their events once, and anyone
              can search, compare, book tickets and read honest reviews from people who actually
              attended. No spam, no fake hype — just a shared calendar for what's on.
            </p>
            <p className="text-ink">
              <strong>Our promise is simple:</strong> if an event is on Happening, it's real, it's
              coming up, and you can book it in under a minute.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 self-start">
            <div className="rounded-xl border border-ink/8 bg-white p-6 shadow-soft">
              <p className="font-display text-4xl font-semibold text-flame">
                {eventsData?.meta?.total ?? "—"}
              </p>
              <p className="mt-2 text-xs uppercase tracking-wider text-ink-faint">Events listed</p>
            </div>
            <div className="rounded-xl border border-ink/8 bg-white p-6 shadow-soft">
              <p className="font-display text-4xl font-semibold text-flame">{cities?.length ?? "—"}</p>
              <p className="mt-2 text-xs uppercase tracking-wider text-ink-faint">Cities covered</p>
            </div>
            <div className="rounded-xl border border-ink/8 bg-white p-6 shadow-soft">
              <p className="font-display text-4xl font-semibold text-flame">{reviews?.length ?? "—"}</p>
              <p className="mt-2 text-xs uppercase tracking-wider text-ink-faint">Recent reviews</p>
            </div>
            <div className="rounded-xl border border-ink/8 bg-white p-6 shadow-soft">
              <p className="font-display text-4xl font-semibold text-flame">100%</p>
              <p className="mt-2 text-xs uppercase tracking-wider text-ink-faint">Bookings online</p>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="border-y border-ink/8 bg-paper-dark/50">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-flame">The road so far</p>
          <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            How Happening grew
          </h2>
          <ol className="mt-10 space-y-0">
            {TIMELINE.map((item, i) => (
              <li key={item.period} className="relative flex gap-6 pb-10 last:pb-0">
                {i < TIMELINE.length - 1 && (
                  <span className="absolute left-[13px] top-8 h-full w-px bg-ink/15" aria-hidden />
                )}
                <span className="relative flex size-7 shrink-0 items-center justify-center rounded-full border border-ink/20 bg-white">
                  <span className="size-2 rounded-full bg-flame" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold">
                    {item.period} <span className="text-ink-faint">— {item.title}</span>
                  </p>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-soft">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-flame">What we stand for</p>
        <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Three values, zero compromise
        </h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-xl border border-ink/8 bg-white p-6 shadow-soft">
              <span className="flex size-10 items-center justify-center rounded-lg bg-flame-ghost text-flame">
                <v.icon size={19} aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-5 rounded-2xl bg-ink-dark px-8 py-10 text-center text-paper sm:flex-row sm:text-left">
          <div>
            <h2 className="font-display text-2xl font-semibold">Want to run an event on Happening?</h2>
            <p className="mt-1.5 text-sm text-paper/60">
              Tell us about it — we'll help you get listed, promoted and booked out.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-flame px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-flame-deep"
          >
            Talk to us <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </section>
    </div>
  );
}

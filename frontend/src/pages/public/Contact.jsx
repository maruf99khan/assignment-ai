import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, MapPin, Clock, Send, CheckCircle2 } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Field from "../../components/ui/Field";
import { Input, Textarea } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { contactService } from "../../services";
import { getApiError } from "../../services/api";

const CONTACT_INFO = [
  { icon: Mail, label: "Email", value: "hello@happening.dev", hint: "We reply within one working day." },
  { icon: MapPin, label: "Office", value: "House 27, Road 4, Banani", hint: "Dhaka 1213, Bangladesh" },
  { icon: Clock, label: "Hours", value: "Sunday – Thursday", hint: "10:00 AM – 6:00 PM" },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", body: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Please enter a valid email.";
    if (form.subject.trim().length < 3) next.subject = "A short subject helps us route your message.";
    if (form.body.trim().length < 10) next.body = "Tell us a bit more — at least 10 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      await contactService.send(form);
      setSent(true);
      toast.success("Message sent — we'll get back to you soon.");
    } catch (err) {
      toast.error(getApiError(err, "Could not send the message. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Contact"
        title="Say hello"
        description="Planning an event, need a refund, or just want to tell us about a great gig we missed? Drop us a line."
        breadcrumb={[{ label: "Contact" }]}
      />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
        {/* Form */}
        <div className="rounded-2xl border border-ink/8 bg-white p-6 shadow-soft sm:p-8">
          {sent ? (
            <div className="flex flex-col items-center py-14 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 size={28} aria-hidden />
              </span>
              <h2 className="mt-5 font-display text-xl font-semibold">Message sent!</h2>
              <p className="mt-2 max-w-sm text-sm text-ink-soft">
                Thanks, {form.name.split(" ")[0]}. We've received your message and will reply to{" "}
                <strong>{form.email}</strong> within one working day.
              </p>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => {
                  setSent(false);
                  setForm({ name: "", email: "", subject: "", body: "" });
                }}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Your name" required error={errors.name}>
                  {({ id, describedBy }) => (
                    <Input
                      id={id}
                      aria-describedby={describedBy}
                      placeholder="Ayesha Rahman"
                      value={form.name}
                      onChange={setField("name")}
                      error={errors.name}
                    />
                  )}
                </Field>
                <Field label="Email" required error={errors.email}>
                  {({ id, describedBy }) => (
                    <Input
                      id={id}
                      aria-describedby={describedBy}
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={setField("email")}
                      error={errors.email}
                    />
                  )}
                </Field>
              </div>
              <Field label="Subject" required error={errors.subject}>
                {({ id, describedBy }) => (
                  <Input
                    id={id}
                    aria-describedby={describedBy}
                    placeholder="e.g. Organizing an event, ticket issue, partnership…"
                    value={form.subject}
                    onChange={setField("subject")}
                    error={errors.subject}
                  />
                )}
              </Field>
              <Field label="Message" required error={errors.body}>
                {({ id, describedBy }) => (
                  <Textarea
                    id={id}
                    aria-describedby={describedBy}
                    placeholder="Tell us everything we need to know…"
                    value={form.body}
                    onChange={setField("body")}
                    error={errors.body}
                  />
                )}
              </Field>
              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-ink-faint">Fields marked * are required.</p>
                <Button type="submit" loading={busy}>
                  <Send size={15} aria-hidden /> Send message
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Info sidebar */}
        <aside className="space-y-4 self-start">
          {CONTACT_INFO.map((c) => (
            <div key={c.label} className="flex items-start gap-4 rounded-xl border border-ink/8 bg-white p-5 shadow-soft">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-flame-ghost text-flame">
                <c.icon size={18} aria-hidden />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-ink-faint">{c.label}</p>
                <p className="mt-0.5 text-sm font-semibold text-ink">{c.value}</p>
                <p className="mt-0.5 text-xs text-ink-faint">{c.hint}</p>
              </div>
            </div>
          ))}
          <div className="rounded-xl bg-ink-dark p-5 text-paper">
            <p className="text-sm font-semibold">Organizers</p>
            <p className="mt-1.5 text-xs leading-relaxed text-paper/60">
              Running an event? Include “Organizer” in the subject line and we'll send you our listing
              guide and ticket dashboard walkthrough.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

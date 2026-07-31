import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { UserRound, Mail, KeyRound, Eye, EyeOff, Sparkles } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";
import Field from "../../components/ui/Field";
import { Input } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import GoogleButton from "./GoogleButton";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
  const { register, busy, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (form.password.length < 6) next.password = "Password must be at least 6 characters.";
    if (form.confirm !== form.password) next.confirm = "Passwords don't match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    try {
      await register(form.name.trim(), form.email, form.password);
      toast.success("Account created — welcome to Happening!");
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AuthLayout
      side={
        <div className="space-y-6">
          <Sparkles size={40} className="mx-auto text-flame" aria-hidden />
          <blockquote className="font-display text-2xl font-medium leading-snug sm:text-3xl">
            “From finding the event to holding the ticket took me under a minute. Exactly how it
            should work.”
          </blockquote>
          <p className="text-sm text-paper/50">— Rafiul K., hackathon regular in Dhaka</p>
        </div>
      }
    >
      <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Join Happening</h1>
      <p className="mt-2 text-sm text-ink-soft">
        One account for bookings, reviews and saved nights out.
      </p>

      <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
        <Field label="Full name" required error={errors.name}>
          {({ id, describedBy }) => (
            <div className="relative">
              <UserRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
              <Input
                id={id}
                aria-describedby={describedBy}
                autoComplete="name"
                placeholder="Ayesha Rahman"
                className="pl-10"
                value={form.name}
                onChange={setField("name")}
                error={errors.name}
              />
            </div>
          )}
        </Field>

        <Field label="Email" required error={errors.email}>
          {({ id, describedBy }) => (
            <div className="relative">
              <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
              <Input
                id={id}
                aria-describedby={describedBy}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="pl-10"
                value={form.email}
                onChange={setField("email")}
                error={errors.email}
              />
            </div>
          )}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Password" required error={errors.password}>
            {({ id, describedBy }) => (
              <div className="relative">
                <KeyRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
                <Input
                  id={id}
                  aria-describedby={describedBy}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Min. 6 characters"
                  className="pl-10 pr-10"
                  value={form.password}
                  onChange={setField("password")}
                  error={errors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-ink-faint transition-colors hover:text-ink"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            )}
          </Field>
          <Field label="Confirm password" required error={errors.confirm}>
            {({ id, describedBy }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repeat password"
                value={form.confirm}
                onChange={setField("confirm")}
                error={errors.confirm}
              />
            )}
          </Field>
        </div>

        <Button type="submit" fullWidth size="lg" loading={busy}>
          Create account
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-ink/10" />
        <span className="text-xs text-ink-faint">or</span>
        <span className="h-px flex-1 bg-ink/10" />
      </div>

      <GoogleButton label="Sign up with Google" />

      <p className="mt-8 text-center text-sm text-ink-soft">
        Already have an account?{" "}
        <Link to="/login" state={location.state} className="font-semibold text-flame hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

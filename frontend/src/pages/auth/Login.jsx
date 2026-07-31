import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, EyeOff, Mail, KeyRound, Quote } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";
import Field from "../../components/ui/Field";
import { Input } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import GoogleButton from "./GoogleButton";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const { login, busy, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  // Already signed in → skip the form.
  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const setField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (form.password.length < 6) next.password = "Password must be at least 6 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;

    try {
      await login(form.email, form.password);
      toast.success("Welcome back!");
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AuthLayout
      side={
        <div className="space-y-6">
          <Quote size={40} className="mx-auto text-flame" aria-hidden />
          <blockquote className="font-display text-2xl font-medium leading-snug sm:text-3xl">
            “Found a gig I'd completely missed, booked in a minute, and the review section actually
            helped me pick the right night.”
          </blockquote>
          <p className="text-sm text-paper/50">— Nusrat J., regular concert-goer in Chattogram</p>
        </div>
      }
    >
      <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Welcome back</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Sign in to book tickets and manage your events.
      </p>

      <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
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

        <Field label="Password" required error={errors.password}>
          {({ id, describedBy }) => (
            <div className="relative">
              <KeyRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
              <Input
                id={id}
                aria-describedby={describedBy}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                className="pl-10 pr-11"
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

        <Button type="submit" fullWidth size="lg" loading={busy}>
          Sign in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-ink/10" />
        <span className="text-xs text-ink-faint">or</span>
        <span className="h-px flex-1 bg-ink/10" />
      </div>

      <GoogleButton label="Continue with Google" />

      <p className="mt-8 text-center text-sm text-ink-soft">
        New to Happening?{" "}
        <Link to="/register" state={location.state} className="font-semibold text-flame hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}

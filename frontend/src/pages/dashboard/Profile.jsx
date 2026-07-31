import { useState } from "react";
import { Camera, LogOut, Mail, ShieldCheck, CalendarDays } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Field from "../../components/ui/Field";
import { Input } from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Avatar from "../../components/ui/Avatar";
import { getApiError } from "../../services/api";
import { formatDate } from "../../utils/format";

export default function Profile() {
  const { profile, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(profile?.name || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await updateProfile({ name: name.trim() });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out. See you at the next event!");
    navigate("/");
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="mt-1 text-sm text-ink-soft">Your public name and account details.</p>
      </div>

      <div className="rounded-xl border border-ink/8 bg-white p-6 shadow-soft">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar name={profile?.name} photoURL={profile?.photoURL} size={64} />
            {!profile?.photoURL && (
              <span className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full bg-ink text-paper">
                <Camera size={11} aria-hidden />
              </span>
            )}
          </div>
          <div>
            <p className="font-display text-lg font-semibold">{profile?.name}</p>
            <p className="flex items-center gap-1.5 text-sm text-ink-faint">
              <Mail size={13} aria-hidden /> {profile?.email}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid gap-3 border-t border-ink/8 pt-6 sm:grid-cols-3">
          <div className="rounded-lg bg-paper/70 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs text-ink-faint">
              <ShieldCheck size={13} aria-hidden /> Role
            </dt>
            <dd className="mt-1 text-sm font-semibold capitalize">{profile?.role}</dd>
          </div>
          <div className="rounded-lg bg-paper/70 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs text-ink-faint">
              <Mail size={13} aria-hidden /> Sign-in
            </dt>
            <dd className="mt-1 text-sm font-semibold capitalize">{profile?.provider}</dd>
          </div>
          <div className="rounded-lg bg-paper/70 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs text-ink-faint">
              <CalendarDays size={13} aria-hidden /> Joined
            </dt>
            <dd className="mt-1 text-sm font-semibold">{formatDate(profile?.createdAt)}</dd>
          </div>
        </dl>
      </div>

      <form onSubmit={save} className="rounded-xl border border-ink/8 bg-white p-6 shadow-soft">
        <h2 className="font-display text-lg font-semibold">Display name</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Shown on your bookings, reviews and organizer listings.
        </p>
        <div className="mt-4 max-w-sm space-y-1.5">
          <Field label="Full name" error={error}>
            {({ id, describedBy }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                maxLength={80}
              />
            )}
          </Field>
          <Button type="submit" loading={busy} disabled={name.trim() === profile?.name}>
            Save changes
          </Button>
        </div>
      </form>

      <div className="rounded-xl border border-red-100 bg-red-50/50 p-6">
        <h2 className="text-sm font-semibold text-red-700">Session</h2>
        <p className="mt-1 text-sm text-red-600/80">Sign out of Happening on this device.</p>
        <Button variant="danger" size="sm" className="mt-4" onClick={handleLogout}>
          <LogOut size={14} aria-hidden /> Sign out
        </Button>
      </div>
    </div>
  );
}

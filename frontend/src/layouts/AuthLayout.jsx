import { Link } from "react-router-dom";
import Logo from "../components/common/Logo";

/**
 * Split-screen layout for login/register.
 * The right panel is pure CSS art — no stock imagery.
 */
export default function AuthLayout({ children, side }) {
  return (
    <div className="flex min-h-screen bg-paper">
      <div className="flex w-full flex-col lg:w-[46%] lg:max-w-2xl">
        <div className="px-6 pb-4 pt-6 sm:px-10">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-16 sm:px-10">
          <div className="w-full max-w-md animate-fade-up">{children}</div>
        </div>
      </div>

      <div className="relative hidden flex-1 overflow-hidden bg-ink-dark lg:block">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 44px, #FAF6F0 44px, #FAF6F0 45px), repeating-linear-gradient(90deg, transparent, transparent 44px, #FAF6F0 44px, #FAF6F0 45px)",
          }}
        />
        <div className="absolute -right-40 -top-40 size-[480px] rounded-full bg-flame/25 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 size-[420px] rounded-full bg-flame-deep/20 blur-3xl" />

        <div className="relative flex h-full flex-col items-center justify-center px-16 text-center text-paper">
          {side}
          <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-3 px-10">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full bg-paper/30" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

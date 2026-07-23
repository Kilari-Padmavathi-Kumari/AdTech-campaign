import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  AlertCircle,
  Crown,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Megaphone,
  UserRound,
  Shield,
  User,
} from "lucide-react";
import { useAuth } from "../../auth/useAuth.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO_ACCOUNTS = [
  {
    role: "User",
    icon: User,
    accent:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  {
    role: "Admin",
    icon: Shield,
    accent:
      "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
  },
  {
    role: "Super Admin",
    icon: Crown,
    accent:
      "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  },
];

export default function Login() {
  const { currentUser, isAuthenticated, login, signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSignup, setIsSignup] = useState(false);

  function getRoleRedirect(role) {
    return ["admin", "superadmin"].includes(role) ? "/admin" : "/";
  }

  if (isAuthenticated) {
    return <Navigate to={getRoleRedirect(currentUser?.role)} replace />;
  }

  function updateEmail(value) {
    setEmail(value);
    setErrors((currentErrors) => ({ ...currentErrors, email: "" }));
    setFormError("");
  }

  function updateName(value) {
    setName(value);
    setErrors((currentErrors) => ({ ...currentErrors, name: "" }));
    setFormError("");
  }

  function updatePassword(value) {
    setPassword(value);
    setErrors((currentErrors) => ({ ...currentErrors, password: "" }));
    setFormError("");
  }

  function handleSubmit(e) {
    e.preventDefault();

    const nextErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (isSignup && trimmedName === "") {
      nextErrors.name = "Name is required";
    }

    if (trimmedEmail === "") {
      nextErrors.email = "Email is required";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address";
    }

    if (password === "") {
      nextErrors.password = "Password is required";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    const result = isSignup
      ? signup(trimmedName, trimmedEmail, password)
      : login(trimmedEmail, password);
    setIsSubmitting(false);

    if (!result.ok) {
      setFormError(result.message);
      return;
    }

    toast.dismiss("auth-success");
    toast.success(isSignup ? "Account created successfully" : "Logged in successfully", {
      id: "auth-success",
      duration: 1800,
    });
    navigate(getRoleRedirect(result.user.role), { replace: true });
  }

  const inputBaseClassName =
    "w-full rounded-lg border bg-white py-3 pl-11 pr-4 text-gray-900 shadow-sm outline-none transition focus:ring-2 focus:ring-emerald-500/40 dark:bg-slate-950 dark:text-slate-100";

  function getInputClassName(fieldName) {
    return errors[fieldName]
      ? `${inputBaseClassName} border-red-400 focus:border-red-500 dark:border-red-500`
      : `${inputBaseClassName} border-gray-200 focus:border-emerald-500 dark:border-slate-700`;
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-emerald-50 via-amber-50 to-rose-50 p-3 text-gray-950 transition-colors dark:from-zinc-950 dark:via-emerald-950 dark:to-stone-950 dark:text-slate-100 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5 dark:bg-slate-900 dark:ring-white/10 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">
              <Megaphone size={28} />
            </div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              AdTech Campaign Manager
            </h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
              {isSignup
                ? "Create a user account to continue."
                : "Welcome Back! Sign in to continue."}
            </p>
          </div>

          {formError && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
              <AlertCircle size={18} className="shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {isSignup && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">
                  Name
                </label>
                <div className="relative">
                  <UserRound
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => updateName(e.target.value)}
                    placeholder="Enter your name"
                    className={getInputClassName("name")}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "signup-name-error" : undefined}
                  />
                </div>
                {errors.name && (
                  <p id="signup-name-error" className="mt-1.5 text-sm font-medium text-red-600">
                    {errors.name}
                  </p>
                )}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">
                Email
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => updateEmail(e.target.value)}
                  placeholder="you@company.com"
                  className={getInputClassName("email")}
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "login-email-error" : undefined}
                />
              </div>
              {errors.email && (
                <p id="login-email-error" className="mt-1.5 text-sm font-medium text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => updatePassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${getInputClassName("password")} pr-11`}
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "login-password-error" : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-600 dark:hover:text-slate-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p id="login-password-error" className="mt-1.5 text-sm font-medium text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white shadow-md shadow-emerald-600/25 transition hover:bg-emerald-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting
                ? isSignup
                  ? "Creating..."
                  : "Signing in..."
                : isSignup
                  ? "Create Account"
                  : "Login"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setIsSignup((value) => !value);
              setName("");
              setErrors({});
              setFormError("");
            }}
            className="mt-4 w-full text-center text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
          >
            {isSignup ? "Already have an account? Login" : "Create new user account"}
          </button>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-xl ring-1 ring-black/5 dark:bg-slate-900 dark:ring-white/10 sm:p-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
            Demo Accounts
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {DEMO_ACCOUNTS.map((account) => {
              const Icon = account.icon;
              return (
                <div
                  key={account.role}
                  className="flex flex-col items-start gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3.5 dark:border-slate-800 dark:bg-slate-950"
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${account.accent}`}>
                    <Icon size={18} />
                  </span>
                  <span className="block text-sm font-semibold text-gray-900 dark:text-slate-100">
                    {account.role}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}


import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Github, Loader2, ShieldCheck, UserPlus, Zap } from "lucide-react";
import { HeroLogo } from "../components/Logo";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../components/ui/Toast";
import { getErrorMessage, oauthAuthorize, oauthProviders, isDemoMode } from "../services/api";
import { useTheme } from "../contexts/ThemeContext";
import { Moon, Sun } from "lucide-react";
import type { OAuthProviderStatus } from "../types";
import { motion } from "framer-motion";

function GoogleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18A10.97 10.97 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  );
}

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const { success, warning, error, info } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    organization: "",
    password: "",
    confirm_password: "",
    accept_terms: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [ssoBusy, setSsoBusy] = useState<string | null>(null);
  const [providers, setProviders] = useState<OAuthProviderStatus[]>([]);

  const demoMode = isDemoMode();
  const { theme, toggleTheme } = useTheme();

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    oauthProviders().then((p) => setProviders(p)).catch(() => undefined);
  }, []);

  const set = (key: keyof typeof form, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) {
      warning("Weak password", "Password must be at least 8 characters with letters and numbers.");
      return;
    }
    if (form.password !== form.confirm_password) {
      warning("Passwords do not match", "Please re-enter your password.");
      return;
    }
    if (!form.accept_terms) {
      warning("Terms required", "You must accept the terms and conditions.");
      return;
    }
    setSubmitting(true);
    try {
      await register({ ...form, accept_terms: form.accept_terms });
      success("Account created", demoMode ? "Welcome to CyberSentinel X (Demo Mode)." : "Welcome to CyberSentinel X.");
      navigate("/dashboard");
    } catch (err) {
      error("Registration failed", getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuth = async (provider: string) => {
    setSsoBusy(provider);
    try {
      const res = await oauthAuthorize(provider);
      if (res.configured && res.authorize_url) {
        window.location.href = res.authorize_url;
      }
    } catch (err) {
      error("OAuth Error", getErrorMessage(err));
    } finally {
      setSsoBusy(null);
    }
  };

  const inputCls = "input";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 bg-black">
      {/* Animated background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[160px] animate-pulse" />
        <div className="absolute -right-48 top-1/4 h-[500px] w-[500px] rounded-full bg-purple-600/10 blur-[160px] animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />
        <div className="absolute inset-0 bg-soc-grid opacity-30" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />
      </div>

      {/* Theme toggle */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={toggleTheme}
          className="rounded border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white hover:border-white/20 transition-all"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-lg"
      >
        {/* Demo mode banner */}
        {demoMode && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-2.5">
            <Zap className="h-4 w-4 text-yellow-400" />
            <div>
              <p className="text-xs font-semibold text-yellow-400">Demo Mode Active</p>
              <p className="text-[10px] text-yellow-400/70">Account will be created locally — no backend server required</p>
            </div>
          </div>
        )}

        <div className="mb-8 flex justify-center">
          <HeroLogo />
        </div>

        <div className="glass relative overflow-hidden p-8 shadow-[0_0_60px_rgba(56,189,248,0.12)]">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500" />

          <h2 className="flex items-center gap-2 text-xl font-bold text-white">
            <UserPlus className="h-5 w-5 text-cyan-400" /> Create analyst account
          </h2>
          <p className="mt-1 text-sm text-slate-400">Join the CyberSentinel X security operations center</p>

          {/* ── OAuth Buttons ── */}
          {providers.length > 0 && (
            <>
              <div className="mt-6 grid grid-cols-1 gap-3">
                {providers.some((p) => p.provider === "google") && (
                  <button
                    type="button"
                    onClick={() => handleOAuth("google")}
                    disabled={!!ssoBusy}
                    className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10 hover:border-white/20 transition-all disabled:opacity-50"
                  >
                    {ssoBusy === "google" ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
                    Sign up with Google
                  </button>
                )}
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-[#0a101f] px-3 text-xs text-slate-500 uppercase tracking-wider">or register with email</span>
                </div>
              </div>
            </>
          )}

          {/* ── Registration Form ── */}
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Full name</label>
              <input className={inputCls} placeholder="Ava Security Analyst" value={form.full_name}
                onChange={(e) => set("full_name", e.target.value)} required />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Email</label>
              <input type="email" className={inputCls} placeholder="you@company.io" value={form.email}
                onChange={(e) => set("email", e.target.value)} required />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Organization</label>
              <input className={inputCls} placeholder="Acme Corp SOC" value={form.organization}
                onChange={(e) => set("organization", e.target.value)} />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className={inputCls + " pr-10"}
                  placeholder="Min 8 chars"
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  required
                />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="label">Confirm password</label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  className={inputCls + " pr-10"}
                  placeholder="Repeat password"
                  value={form.confirm_password}
                  onChange={(e) => set("confirm_password", e.target.value)}
                  required
                />
                <button type="button" onClick={() => setShowConfirm((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs sm:col-span-2 text-slate-400 cursor-pointer">
              <input type="checkbox" checked={form.accept_terms} onChange={(e) => set("accept_terms", e.target.checked)}
                className="h-3.5 w-3.5 accent-cyan-500" />
              I accept the Terms of Service and Security Policy
            </label>

            <button type="submit" disabled={submitting} className="btn-primary w-full sm:col-span-2">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {submitting ? "Creating account…" : "Create Account"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-cyan-400 hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}

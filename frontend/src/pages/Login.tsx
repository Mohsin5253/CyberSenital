import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Github, Loader2, Lock, Mail, ShieldCheck, Zap } from "lucide-react";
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

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const { success, warning, error, info } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ssoBusy, setSsoBusy] = useState<string | null>(null);
  const [providers, setProviders] = useState<OAuthProviderStatus[]>([]);

  const demoMode = isDemoMode();
  const { theme, toggleTheme } = useTheme();

  // If already authenticated, redirect to dashboard immediately
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    oauthProviders().then((p) => setProviders(p)).catch(() => undefined);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      warning("Missing credentials", "Enter your email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password, rememberMe);
      success("Welcome back", "Successfully authenticated to the SOC console.");
      navigate("/dashboard");
    } catch (err) {
      error("Login failed", getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuth = async (provider: string) => {
    setSsoBusy(provider);
    try {
      const res = await oauthAuthorize(provider);
      if (res.configured && res.authorize_url) {
        // Real OAuth — redirect to the provider's consent screen
        window.location.href = res.authorize_url;
      } else {
        // Demo mode — tokens & user are already stored in localStorage by
        // oauthAuthorize. Use a hard redirect so the fresh page load picks
        // them up via tokenStore.getUser() in AuthProvider's useState,
        // avoiding the React-state race condition that blocked navigate().
        const providerName = provider === "google" ? "Google" : "GitHub";
        info(
          `${providerName} Demo`,
          res.message ?? `Signed in with ${providerName} (demo mode)`,
        );
        window.location.href = "/dashboard";
      }
    } catch (err) {
      error("SSO error", getErrorMessage(err));
    } finally {
      setSsoBusy(null);
    }
  };

  const fillDemo = (role: string) => {
    if (role === "admin") {
      setEmail("admin@cybersentinel.io");
      setPassword("Admin@2026");
    } else if (role === "analyst") {
      setEmail("analyst@cybersentinel.io");
      setPassword("Analyst@2026");
    } else {
      setEmail("viewer@cybersentinel.io");
      setPassword("Viewer@2026");
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 bg-black">
      {/* ── Animated background ── */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[160px] animate-pulse" />
        <div className="absolute -right-48 top-1/4 h-[500px] w-[500px] rounded-full bg-purple-600/10 blur-[160px] animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-soc-grid opacity-30" />
        {/* Glow lines */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />
      </div>

      {/* Theme toggle */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={toggleTheme}
          className="rounded border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white hover:border-white/20 transition-all"
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Demo mode banner */}
        {demoMode && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-5 flex items-center gap-3 rounded border border-yellow-500/30 bg-yellow-500/10 px-4 py-3"
          >
            <Zap className="h-4 w-4 shrink-0 text-yellow-400" />
            <div>
              <p className="text-xs font-bold tracking-widest uppercase text-yellow-400">Demo Mode Active</p>
              <p className="text-[10px] font-mono text-yellow-400/70">
                Backend server not detected — using local demo authentication
              </p>
            </div>
          </motion.div>
        )}

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
          className="mb-10 flex justify-center"
        >
          <HeroLogo />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          className="glass relative overflow-hidden p-8"
          style={{ boxShadow: "0 0 60px rgba(6,182,212,0.08), 0 0 120px rgba(168,85,247,0.05)" }}
        >
          {/* Top accent stripe */}
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-cyan-500 via-purple-500 to-cyan-500" />

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-9 w-9 items-center justify-center rounded border border-cyan-500/30 bg-cyan-500/10">
                <ShieldCheck className="h-4 w-4 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-widest text-white uppercase">SOC Access Portal</h2>
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">CyberSentinel-X Command Console</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-slate-500 mb-2" htmlFor="email">
                Analyst Identifier
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="email"
                  type="email"
                  className="w-full bg-black/40 border border-white/10 rounded pl-10 pr-4 py-3 text-sm font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                  placeholder="analyst@cybersentinel.io"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[10px] font-bold tracking-widest uppercase text-slate-500 mb-2" htmlFor="password">
                Authentication Key
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="w-full bg-black/40 border border-white/10 rounded pl-10 pr-10 py-3 text-sm font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                  placeholder="••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-slate-500 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 accent-cyan-500"
                />
                Persist session
              </label>
              <Link to="/forgot-password" className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 hover:text-cyan-300 transition-colors">
                Reset credentials →
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full relative overflow-hidden rounded border border-cyan-500/50 bg-cyan-500/10 px-4 py-3 text-sm font-bold tracking-widest uppercase text-cyan-400 hover:bg-cyan-500/20 hover:text-white hover:border-cyan-500 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              {submitting ? "AUTHENTICATING..." : "INITIATE SECURE SESSION"}
            </button>
          </form>

          {/* SSO Divider */}
          <div className="mt-6">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-white/5" />
              <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-slate-600">or authenticate via</span>
              <div className="h-px flex-1 bg-white/5" />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => handleOAuth("google")}
                disabled={ssoBusy !== null}
                className="flex items-center justify-center gap-2 rounded border border-white/10 bg-white/5 px-3 py-3 text-xs font-bold uppercase tracking-widest text-slate-400 hover:bg-white/10 hover:text-white hover:border-white/20 transition-all disabled:opacity-50"
              >
                {ssoBusy === "google" ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleIcon />}
                Google
              </button>
            </div>
            <p className="mt-2 text-center text-[9px] font-mono uppercase tracking-widest text-slate-600">
              {providers.some((p) => p.configured)
                ? "SSO is configured — click to authenticate"
                : "Demo mode — SSO simulates login without external providers"}
            </p>
          </div>

          {/* Demo accounts */}
          <div className="mt-6 rounded border border-white/5 bg-black/40 p-4">
            <p className="mb-3 text-[10px] font-bold tracking-widest uppercase text-slate-400 flex items-center gap-2">
              <Zap className="h-3 w-3 text-yellow-500" /> Quick Access — Demo Credentials
            </p>
            <div className="space-y-2">
              {[
                { role: "admin", email: "admin@cybersentinel.io", pass: "Admin@2026", badge: "ADMIN", color: "text-cyan-400", badgeColor: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10" },
                { role: "analyst", email: "analyst@cybersentinel.io", pass: "Analyst@2026", badge: "ANALYST", color: "text-purple-400", badgeColor: "text-purple-400 border-purple-500/30 bg-purple-500/10" },
                { role: "viewer", email: "viewer@cybersentinel.io", pass: "Viewer@2026", badge: "VIEWER", color: "text-green-400", badgeColor: "text-green-400 border-green-500/30 bg-green-500/10" },
              ].map((d) => (
                <button
                  key={d.role}
                  type="button"
                  onClick={() => fillDemo(d.role)}
                  className="flex w-full items-center justify-between rounded px-3 py-2 text-left hover:bg-white/5 transition-colors"
                >
                  <span className="font-mono text-[10px]">
                    <span className={d.color}>{d.email}</span>
                    <span className="text-slate-600 ml-1">/ {d.pass}</span>
                  </span>
                  <span className={`px-1.5 py-0.5 rounded border text-[8px] font-bold tracking-widest uppercase ${d.badgeColor}`}>
                    {d.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="mt-6 text-center text-[10px] font-mono uppercase tracking-widest text-slate-600"
        >
          New analyst?{" "}
          <Link to="/register" className="text-cyan-500 hover:text-cyan-400 transition-colors">
            Request access →
          </Link>
        </motion.p>
      </div>
    </div>
  );
}

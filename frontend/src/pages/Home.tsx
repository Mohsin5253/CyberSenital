import { useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Brain, Database, Layers, MapPin, Play, Radar, Shield, ShieldCheck, Target, Moon, Sun, LogOut, User, ArrowRight,
} from "lucide-react";
import { Logo } from "../components/Logo";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import { motion, useScroll, useTransform } from "framer-motion";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "spline-viewer": any;
    }
  }
}

const FEATURES = [
  { icon: <Brain className="h-5 w-5" />, title: "Predictive AI", desc: "ML-powered withdrawal location & time prediction with explainability", color: "#a78bfa" },
  { icon: <MapPin className="h-5 w-5" />, title: "Geospatial Intelligence", desc: "Live risk heatmaps with DBSCAN clustering and ML-enhanced scoring", color: "#f87171" },
  { icon: <Radar className="h-5 w-5" />, title: "Entity Correlation", desc: "Network analysis connecting complaints, accounts, devices, and IPs", color: "#22d3ee" },
  { icon: <Target className="h-5 w-5" />, title: "Anomaly Detection", desc: "Isolation Forest + LOF ensemble for suspicious pattern detection", color: "#fb923c" },
  { icon: <Database className="h-5 w-5" />, title: "Real Data Pipeline", desc: "Upload CSV/XLSX — scan, analyze, predict, alert in real-time", color: "#4ade80" },
  { icon: <ShieldCheck className="h-5 w-5" />, title: "Evidence Integrity", desc: "SHA-256 hashed audit trail with tamper-evident ledger", color: "#38bdf8" },
];

const PIPELINE = ["SCAN", "UNDERSTAND", "PREDICT", "LOCATE", "ALERT", "INTERVENE"];

export default function Home() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user, logout } = useAuth();
  
  // Track scroll progress for parallax effects
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Parallax transformations
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  
  const featuresY = useTransform(scrollYProgress, [0.2, 0.5], [100, 0]);
  const featuresOpacity = useTransform(scrollYProgress, [0.2, 0.4], [0, 1]);

  const pipelineY = useTransform(scrollYProgress, [0.7, 1], [100, 0]);

  // Ensure body can scroll
  useEffect(() => {
    document.body.style.overflow = 'auto';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <main ref={containerRef} className="w-full relative bg-black text-white selection:bg-cyan-500/30">
      
      {/* 3D Spline Canvas fixed in background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* We use an opacity fade mask at the bottom to blend it cleanly */}
        <div className="absolute inset-0 z-10 pointer-events-none bg-black/30 bg-gradient-to-b from-transparent via-black/40 to-black/90" />
        <spline-viewer
          url="https://prod.spline.design/BVrIidBRMYu6MzhB/scene.splinecode" 
          class="w-full h-full object-cover opacity-80"
        ></spline-viewer>
      </div>

      {/* Top Navigation (Sticky) */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-6 lg:px-12 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm pointer-events-auto">
        <Logo size={32} />
        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="rounded-lg p-2 text-slate-400 hover:text-white transition-colors">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {isAuthenticated ? (
            /* ── Logged-in state ── */
            <>
              <div className="hidden sm:flex items-center gap-2 text-sm text-slate-300">
                <div className="h-7 w-7 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                  <User className="h-3.5 w-3.5 text-cyan-400" />
                </div>
                <span className="font-semibold text-white max-w-[120px] truncate">{user?.full_name ?? user?.email}</span>
              </div>
              <button
                onClick={() => navigate("/dashboard")}
                className="btn-primary text-xs flex items-center gap-2"
              >
                <Layers className="h-3.5 w-3.5" />
                Go to Dashboard
              </button>
              <button
                onClick={() => { logout(); navigate("/"); }}
                title="Sign out"
                className="rounded-lg p-2 text-slate-400 hover:text-red-400 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            /* ── Logged-out state ── */
            <>
              <Link to="/login" className="text-sm font-bold tracking-widest text-white uppercase hover:text-cyan-400 transition-colors">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary text-xs ml-2">
                Initiate Access
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Foreground Scrollable Content */}
      <div className="relative z-10 w-full min-h-[300vh] flex flex-col pointer-events-none">
        
        {/* PAGE 1: HERO (100vh) */}
        <motion.section 
          style={{ y: heroY, opacity: heroOpacity }}
          className="w-full h-screen flex items-center px-6 lg:px-12 pt-20"
        >
          <div className="max-w-3xl pointer-events-auto">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                <Shield className="h-4 w-4 text-cyan-400" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400">
                  SIH 2026 · Problem Statement SIH26184
                </span>
              </div>

              <h1 className="text-5xl font-black leading-tight tracking-tighter text-white lg:text-7xl mb-4 drop-shadow-2xl">
                <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
                  CYBERSENTINEL
                </span>
                <span className="text-white">{" "}X</span>
              </h1>

              <h2 className="text-xl lg:text-2xl font-bold text-slate-300 tracking-wide mb-6 drop-shadow-lg">
                Predict Cybercrime. Locate Risk. Enable Proactive Intervention.
              </h2>

              <p className="max-w-xl text-sm lg:text-base leading-relaxed text-slate-200 font-mono mb-10 drop-shadow-md">
                AI-powered cybercrime intelligence that transforms complaints and financial signals
                into predictive, geospatial, and actionable intelligence. Welcome to the future of SOC defense.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-4">
                {isAuthenticated ? (
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="btn-primary px-8 py-4 text-sm flex items-center gap-3 bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_30px_rgba(6,182,212,0.4)]"
                  >
                    <Layers className="h-4 w-4" />
                    LAUNCH COMMAND CENTER
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => navigate("/login")}
                      className="btn-primary px-8 py-4 text-sm flex items-center gap-3 bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_30px_rgba(6,182,212,0.4)]"
                    >
                      <Layers className="h-4 w-4" />
                      LAUNCH COMMAND CENTER
                    </button>
                    <button
                      onClick={() => navigate("/login")}
                      className="rounded border border-white/20 bg-white/5 px-8 py-4 text-sm font-bold uppercase tracking-widest text-white hover:bg-white/10 hover:border-white/40 transition-all flex items-center gap-3 backdrop-blur-md"
                    >
                      <Play className="h-4 w-4" />
                      Sign In to Access
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* PAGE 2: FEATURES (Space via margin) */}
        <motion.section 
          style={{ y: featuresY, opacity: featuresOpacity }}
          className="w-full h-screen flex flex-col justify-center px-6 lg:px-12 pointer-events-auto"
        >
          <div className="w-full max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h3 className="text-sm font-bold uppercase tracking-[0.4em] text-cyan-400 mb-4 drop-shadow-md">
                Core Capabilities
              </h3>
              <p className="text-3xl font-black text-white tracking-tight drop-shadow-2xl">
                An ecosystem of autonomous defense agents.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="rounded-xl border border-white/20 bg-black/60 backdrop-blur-2xl p-8 hover:bg-black/80 hover:border-white/40 transition-all duration-300 shadow-2xl"
                >
                  <div
                    className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg shadow-inner"
                    style={{ background: `${f.color}20`, color: f.color, border: `1px solid ${f.color}40` }}
                  >
                    {f.icon}
                  </div>
                  <h4 className="text-lg font-bold text-white mb-2 tracking-wide drop-shadow-sm">
                    {f.title}
                  </h4>
                  <p className="text-sm leading-relaxed text-slate-200 font-mono">
                    {f.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* PAGE 3: PIPELINE & FOOTER */}
        <motion.section 
          style={{ y: pipelineY }}
          className="w-full h-screen flex flex-col justify-end items-center px-6 lg:px-12 pb-12 pointer-events-auto"
        >
          <div className="w-full max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="rounded-2xl border border-purple-500/30 bg-purple-900/20 backdrop-blur-2xl p-10 text-center shadow-[0_0_50px_rgba(168,85,247,0.15)] mb-20"
            >
              <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-purple-400 mb-8">
                Autonomous Pipeline Flow
              </h3>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {PIPELINE.map((step, i) => (
                  <div key={step} className="flex items-center gap-3">
                    <span className="rounded bg-black/60 border border-purple-500/50 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg">
                      {step}
                    </span>
                    {i < PIPELINE.length - 1 && (
                      <ArrowRight className="h-4 w-4 text-purple-500/50" />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>

            <footer className="border-t border-white/10 pt-8 text-center text-slate-500">
              <p className="text-[10px] uppercase tracking-widest font-mono">
                CyberSentinel-X · Predictive Financial Cybercrime Intelligence · SIH26184
              </p>
              <p className="mt-2 text-[9px] font-mono opacity-50">
                Synthetic / Demo Data — Not real government statistics
              </p>
            </footer>
          </div>
        </motion.section>

      </div>
    </main>
  );
}

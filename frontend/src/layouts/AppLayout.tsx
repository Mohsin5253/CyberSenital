import { useState, type ReactNode, useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Boxes,
  Brain,
  Bug,
  Cpu,
  Database,
  Dna,
  FileText,
  Fingerprint,
  Gauge,
  GitBranch,
  Globe,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Microscope,
  Network,
  Radar,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  ShieldHalf,
  TrendingUp,
  UserCog,
  Users,
  X,
  Zap,
} from "lucide-react";
import { Logo } from "../components/Logo";
import { useAuth } from "../contexts/AuthContext";
import { useWebSocket } from "../hooks/useWebSocket";
import { isDemoMode } from "../services/api";

const NAV_GROUPS: Array<{ label: string; items: Array<{ to: string; label: string; icon: ReactNode }> }> = [
  {
    label: "Command Center",
    items: [
      { to: "/dashboard", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
      { to: "/cybercrime-scanner", label: "Cybercrime Scanner", icon: <Bug className="h-4 w-4" /> },
      { to: "/sih-demo", label: "SIH Demo Mode", icon: <Zap className="h-4 w-4" /> },
    ],
  },
  {
    label: "Financial Intelligence",
    items: [
      { to: "/financial-intelligence", label: "Financial Intel", icon: <TrendingUp className="h-4 w-4" /> },
      { to: "/predictive-alerts", label: "Predictive Intelligence", icon: <Brain className="h-4 w-4" /> },
      { to: "/gis-heatmap", label: "Risk Heatmap", icon: <Map className="h-4 w-4" /> },
      { to: "/threat-globe", label: "Threat Globe", icon: <Globe className="h-4 w-4" /> },
      { to: "/entity-network", label: "Entity Network", icon: <Network className="h-4 w-4" /> },
    ],
  },
  {
    label: "Alerts & Incidents",
    items: [
      { to: "/alerts", label: "Alerts", icon: <AlertTriangle className="h-4 w-4" /> },
      { to: "/incidents", label: "Incidents", icon: <ShieldHalf className="h-4 w-4" /> },
      { to: "/lea-dashboard", label: "LEA Dashboard", icon: <Shield className="h-4 w-4" /> },
      { to: "/live-events", label: "Live Events", icon: <Radar className="h-4 w-4" /> },
    ],
  },
  {
    label: "Investigation & Cases",
    items: [
      { to: "/investigation", label: "Investigation Cases", icon: <Search className="h-4 w-4" /> },
      { to: "/evidence-ledger", label: "Evidence & Audit", icon: <Boxes className="h-4 w-4" /> },
      { to: "/incident-reports", label: "Intelligence Reports", icon: <FileText className="h-4 w-4" /> },
    ],
  },
  {
    label: "ML & Analytics",
    items: [
      { to: "/model-performance", label: "Model Performance", icon: <Microscope className="h-4 w-4" /> },
      { to: "/what-if", label: "What-If Simulator", icon: <Cpu className="h-4 w-4" /> },
      { to: "/analytics", label: "Analytics", icon: <BarChart3 className="h-4 w-4" /> },
      { to: "/monitoring", label: "System Monitor", icon: <Activity className="h-4 w-4" /> },
    ],
  },
  {
    label: "Advanced Modules",
    items: [
      { to: "/threat-intelligence", label: "Threat Intel", icon: <Fingerprint className="h-4 w-4" /> },
      { to: "/risk-overview", label: "Risk Overview", icon: <Gauge className="h-4 w-4" /> },
      { to: "/attack-dna", label: "Attack DNA", icon: <Dna className="h-4 w-4" /> },
      { to: "/attack-graph", label: "Attack Graph", icon: <GitBranch className="h-4 w-4" /> },
      { to: "/campaigns", label: "Campaigns", icon: <Users className="h-4 w-4" /> },
      { to: "/data-sources", label: "Data Sources", icon: <Database className="h-4 w-4" /> },
      { to: "/response-center", label: "Response Center", icon: <ShieldCheck className="h-4 w-4" /> },
      { to: "/malware-analysis", label: "Malware Analysis", icon: <Bug className="h-4 w-4" /> },
    ],
  },
];

const ADMIN_NAV_GROUP = {
  label: "Platform",
  items: [
    { to: "/defense-center", label: "Defense Center", icon: <ShieldCheck className="h-4 w-4" /> },
    { to: "/admin/users", label: "Users & RBAC", icon: <UserCog className="h-4 w-4" /> }
  ],
};

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.roles.includes("ADMIN") ?? false;
  const groups = isAdmin ? [...NAV_GROUPS, ADMIN_NAV_GROUP] : NAV_GROUPS;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col glass m-4 mb-4 mr-0">
          <div className="flex h-20 items-center justify-between border-b border-white/5 px-6">
            <Logo />
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors lg:hidden">
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-6 scrollbar-hide">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-500/60">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onClose}
                      className={({ isActive }) => `nav-item group ${isActive ? "active" : ""}`}
                    >
                      {({ isActive }) => (
                        <>
                          <span className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                            {item.icon}
                          </span>
                          <span className="tracking-wide">{item.label}</span>
                          {isActive && (
                            <motion.div
                              layoutId="activeNav"
                              className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500/10 to-transparent pointer-events-none"
                              initial={false}
                              transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            />
                          )}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-white/5 p-4 bg-black/20">
            <NavLink to="/settings" onClick={onClose} className="nav-item mb-2">
              <Settings className="h-4 w-4" />
              Settings
            </NavLink>
            <div className="flex items-center gap-3 rounded-xl px-3 py-3 bg-white/5 border border-white/10 backdrop-blur-md">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 text-sm font-bold text-white shadow-[0_0_15px_rgba(34,211,238,0.4)]">
                {(user?.full_name ?? "A").slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-200">{user?.full_name}</p>
                <p className="truncate text-[10px] text-cyan-400 font-mono tracking-wider">
                  {user?.roles[0]}
                </p>
              </div>
              <button onClick={handleLogout} title="Log out" className="text-slate-400 hover:text-red-400 transition-colors">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function TopBar({ onMenu }: { onMenu: () => void }) {
  const { connected } = useWebSocket();

  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const demoMode = isDemoMode();

  // Ensure dark mode is strictly set
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  const submitSearch = () => {
    const q = searchQuery.trim();
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
    } else {
      navigate("/search");
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center gap-4 px-6 pt-4 pb-2">
      <div className="glass w-full h-full flex items-center px-6 gap-4">
        <button onClick={onMenu} className="text-slate-400 hover:text-white transition-colors lg:hidden">
          <Menu className="h-5 w-5" />
        </button>
        
        <div className="hidden flex-1 md:flex flex-col justify-center">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-200">
              CyberSentinel-X
            </h1>
            <span className="text-slate-600">/</span>
            <span className="text-xs font-mono text-cyan-400 tracking-wider">COMMAND_CENTER</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <form
            className="hidden items-center gap-2 rounded-lg bg-black/40 border border-white/10 px-3 py-1.5 md:flex transition-colors focus-within:border-cyan-500/50 focus-within:bg-black/60"
            onSubmit={(e) => { e.preventDefault(); submitSearch(); }}
          >
            <Search className="h-4 w-4 text-slate-500" />
            <input
              className="w-48 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
              placeholder="Search intelligence..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="flex items-center gap-1">
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/5 text-slate-400 border border-white/10">⌘</span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/5 text-slate-400 border border-white/10">K</span>
            </div>
          </form>

          <div className="h-6 w-[1px] bg-white/10 hidden md:block"></div>

          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">System</span>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e] animate-pulse"></span>
                <span className="text-[10px] font-mono text-green-400">ONLINE</span>
              </div>
            </div>
            
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">AI Agents</span>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_#06b6d4]"></span>
                <span className="text-[10px] font-mono text-cyan-400">5 ACTIVE</span>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Telemetry</span>
              <div className="flex items-center gap-1.5">
                <span className={`h-1.5 w-1.5 rounded-full ${demoMode ? 'bg-orange-500 shadow-[0_0_8px_#f97316]' : connected ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-yellow-500 shadow-[0_0_8px_#eab308]'}`}></span>
                <span className={`text-[10px] font-mono ${demoMode ? 'text-orange-400' : connected ? 'text-green-400' : 'text-yellow-400'}`}>
                  {demoMode ? "SIMULATED" : connected ? "REAL-TIME" : "SYNCING"}
                </span>
              </div>
            </div>
          </div>

          <div className="h-6 w-[1px] bg-white/10 hidden sm:block"></div>

          <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors text-slate-400 hover:text-white" title="Notifications">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("scroll-animate-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -40px 0px" }
    );

    // Add a slight delay to allow React to render the new page elements
    const timer = setTimeout(() => {
      // Find all target elements that aren't already handled by framer-motion
      document
        .querySelectorAll(
          "main .glass, main .table-base, main h1, main h2, main h3"
        )
        .forEach((el) => {
          // Skip if already inside a motion element that handles its own animation
          if (!el.closest(".framer-motion")) {
            el.classList.add("scroll-animate-hidden");
            observer.observe(el);
          }
        });
    }, 150);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#050811] text-slate-200 selection:bg-cyan-500/30">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-[300px]">
        <TopBar onMenu={() => setSidebarOpen(true)} />
        <main className="flex-1 p-6 lg:p-8 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="px-8 py-4 text-center">
          <div className="glass inline-block px-6 py-2 rounded-full scroll-animate-hidden">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
              CyberSentinel-X · Agentic AI Defense Platform · SECURE CONNECTION
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

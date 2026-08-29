import { useEffect, useState, lazy, Suspense } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";

import {
  AlertTriangle, Bot, Brain, ChevronRight, FileText as FileTextIcon, Loader2,
  ShieldCheck, Siren, Activity, Clock, Globe
} from "lucide-react";
import { api, getErrorMessage } from "../services/api";
import { useSocket } from "../contexts/WebSocketContext";
import { EmptyState, SeverityBadge, Skeleton, StatusBadge } from "../components/ui";
import type { DashboardSummary, SecurityEvent } from "../types";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { CyberCore } from "../components/CyberCore";

const ThreatSpace3D = lazy(() => import("../components/charts/ThreatSpace3D"));
const AttackBar3D = lazy(() => import("../components/charts/AttackBar3D"));





// ... Animated Number Component ...
function AnimatedNumber({ value }: { value: number }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, type: "spring" }}
      className="kpi-value"
    >
      {value.toLocaleString()}
    </motion.span>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.02, y: -2 }}
      className="glass flex flex-col p-4 relative overflow-hidden group"
    >
      <div className="absolute top-0 left-0 w-1 h-full" style={{ background: color, boxShadow: `0 0 15px ${color}` }} />
      <p className="label ml-2 transition-colors group-hover:text-white">{label}</p>
      <div className="ml-2 mt-auto">
        <AnimatedNumber value={value} />
      </div>
      
      {/* Decorative background glow */}
      <div 
        className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-10 transition-opacity group-hover:opacity-20 blur-xl"
        style={{ background: color }}
      />
    </motion.div>
  );
}

// ... Live Event Feed ...
function LiveEventFeed() {
  const [events, setEvents] = useState<Array<Record<string, unknown>>>([]);
  const { connected, on } = useSocket();

  useEffect(() => {
    api.get<SecurityEvent[]>("/events/live", { params: { limit: 8 } }).then((res) => {
      setEvents(res.data.map((e) => ({ ...e })));
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    on("new_event", (data: any) => {
      setEvents((prev) => [{ ...data, timestamp: data.timestamp ?? new Date().toISOString() }, ...prev].slice(0, 8));
    });
  }, [on]);

  return (
    <div className="glass flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 tracking-wide">
            <Activity className="h-4 w-4 text-cyan-400" /> LIVE THREAT TELEMETRY
          </h3>
          <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mt-1">
            {connected ? "STREAMING VIA WEBSOCKET" : "MOST RECENT EVENTS"}
          </p>
        </div>
      </div>
      <div className="flex-1 overflow-hidden p-2">
        <div className="space-y-1">
          {events.length === 0 && <EmptyState icon={<Siren className="h-8 w-8" />} title="No events yet" />}
          {events.map((e, i) => (
            <motion.div 
              key={(e.event_id as string) || i} 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 rounded-lg px-3 py-2 font-mono text-[10px] hover:bg-white/5 transition-colors border border-transparent hover:border-white/5"
            >
              <div className="w-16">
                <span className="text-slate-500 tracking-wider">
                  {new Date(e.timestamp as string).toLocaleTimeString([], { hour12: false })}
                </span>
              </div>
              <div className="w-20">
                <SeverityBadge severity={e.severity as string} />
              </div>
              <span className="flex-1 truncate text-slate-300 font-semibold tracking-wider">{e.event_type as string}</span>
              {Boolean(e.is_anomalous) && (
                <span className="badge !bg-red-500/20 !text-red-400 !border-red-500/30">ANOMALY</span>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ... Main Dashboard Component ...
export default function Dashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await api.get<DashboardSummary>("/dashboard/summary")).data,
  });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { on } = useSocket();

  useEffect(() => {
    on("new_incident", () => queryClient.invalidateQueries({ queryKey: ["dashboard"] }));
    on("incident_updated", () => queryClient.invalidateQueries({ queryKey: ["dashboard"] }));
    on("new_alert", () => queryClient.invalidateQueries({ queryKey: ["dashboard"] }));
  }, [on, queryClient]);

  if (error) {
    return (
      <div className="glass p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 mb-4">
          <AlertTriangle className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-lg font-bold text-white tracking-wide">TELEMETRY OFFLINE</h2>
        <p className="mt-2 text-sm text-slate-400 max-w-md">{getErrorMessage(error)}</p>
        <button className="btn-ghost mt-6" onClick={() => queryClient.invalidateQueries({ queryKey: ["dashboard"] })}>
          INITIATE RECONNECT
        </button>
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  // Extract key metrics for new KPI layout
  const alertsKpi = data.kpis.find(k => k.label.toLowerCase().includes('alert'))?.value || 0;
  const criticalKpi = data.alerts_by_severity?.CRITICAL || 0;
  const activeIncidents = data.recent_incidents.filter(i => i.status !== 'CLOSED' && i.status !== 'RESOLVED').length;
  const highRisk = data.recent_incidents.filter(i => (i.risk_score || 0) >= 70).length;
  const anomaliesKpi = data.kpis.find(k => k.label.toLowerCase().includes('anomal'))?.value || 0;
  const pendingApprovals = 2; // Mocking this since it's not directly in dashboard summary, or 0

const staggerContainer: any = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const fadeInUp: any = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

  return (
    <motion.div 
      variants={staggerContainer} 
      initial="hidden" 
      animate="show" 
      className="space-y-6"
    >
      
      {/* ── HERO SOC HEADER ── */}
      <motion.div variants={fadeInUp} className="mb-8">
        <h1 className="text-3xl font-bold tracking-widest text-white uppercase" style={{ textShadow: "0 0 30px rgba(34,211,238,0.3)" }}>
          Security Operations Center
        </h1>
        <p className="mt-2 text-sm text-cyan-400 font-mono tracking-wider">
          Autonomous detection. Explainable intelligence. Human-controlled response.
        </p>
      </motion.div>

      {/* ── 3D CYBER CORE & KPIS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-auto lg:h-[450px]">
        {/* Left KPIs */}
        <motion.div variants={fadeInUp} className="lg:col-span-3 flex flex-col gap-4 justify-center">
          <StatCard label="ALERTS" value={alertsKpi} color="#38bdf8" />
          <StatCard label="CRITICAL" value={criticalKpi} color="#ef4444" />
          <StatCard label="ACTIVE INCIDENTS" value={activeIncidents} color="#a855f7" />
        </motion.div>

        {/* Center 3D Core */}
        <motion.div variants={fadeInUp} className="lg:col-span-6 glass flex flex-col relative overflow-hidden min-h-[350px]">
          <div className="absolute top-4 left-4 z-10">
            <p className="text-[10px] font-mono tracking-[0.2em] text-cyan-500 uppercase">Agentic AI Pipeline</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse"></span>
              <span className="text-xs text-slate-300 font-semibold tracking-widest">SYSTEM ACTIVE</span>
            </div>
          </div>
          <div className="flex-1 w-full">
            <ErrorBoundary>
              <Suspense fallback={<div className="flex h-full items-center justify-center"><Loader2 className="animate-spin text-cyan-500 h-8 w-8" /></div>}>
                <CyberCore />
              </Suspense>
            </ErrorBoundary>
          </div>
        </motion.div>

        {/* Right KPIs */}
        <motion.div variants={fadeInUp} className="lg:col-span-3 flex flex-col gap-4 justify-center">
          <StatCard label="HIGH RISK" value={highRisk} color="#f97316" />
          <StatCard label="ANOMALIES" value={anomaliesKpi} color="#eab308" />
          <StatCard label="PENDING APPROVALS" value={pendingApprovals} color="#22c55e" />
        </motion.div>
      </div>

      {/* ── LIVE THREAT STREAM & AI INVESTIGATION ── */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, type: "spring" }}
        className="grid gap-6 lg:grid-cols-12"
      >
        <div className="lg:col-span-7 h-[380px]">
          <LiveEventFeed />
        </div>

        <div className="lg:col-span-5 h-[380px]">
          <div className="glass h-full flex flex-col">
            <div className="p-4 border-b border-white/5 bg-black/20">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 tracking-wide">
                <Brain className="h-4 w-4 text-purple-400" /> AI INVESTIGATION PIPELINE
              </h3>
            </div>
            <div className="flex-1 p-5 overflow-y-auto custom-scrollbar">
              {data.ai_investigation_summary ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-base font-bold text-white tracking-wide">{data.ai_investigation_summary.incident_title}</p>
                      <p className="font-mono text-[10px] text-cyan-400 mt-1">{data.ai_investigation_summary.incident_id}</p>
                    </div>
                    <div className="text-right">
                      <div className="badge !bg-purple-500/20 !text-purple-300 !border-purple-500/30">
                        {data.ai_investigation_summary.verdict}
                      </div>
                    </div>
                  </div>
                  
                  <div className="rounded-xl border border-white/10 bg-black/40 p-4">
                    <p className="text-xs leading-relaxed text-slate-400">
                      {data.ai_investigation_summary.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">AI Confidence</p>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full"
                          style={{ width: `${data.ai_investigation_summary.confidence}%` }}
                        />
                      </div>
                    </div>
                    <span className="font-mono text-sm text-cyan-400 font-bold">{data.ai_investigation_summary.confidence}%</span>
                  </div>

                  <div className="pt-4 flex gap-3">
                    <button
                      className="btn-primary flex-1"
                      onClick={() => navigate(`/incidents?open=${data.ai_investigation_summary?.incident_id}`)}
                    >
                      Open Case File <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <EmptyState icon={<Bot className="h-8 w-8 text-slate-600" />} title="System Idle" description="Awaiting telemetry triggers to begin autonomous investigation." />
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── 3D THREAT VISUALIZATION (Legacy) ── */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, type: "spring" }}
        className="grid gap-6 lg:grid-cols-2"
      >
        <ErrorBoundary>
          <div className="glass">
            <div className="p-4 border-b border-white/5 bg-black/20">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 tracking-wide">
                <Globe className="h-4 w-4 text-blue-400" /> 3D THREAT SPACE
              </h3>
            </div>
            <div className="p-2">
              <Suspense fallback={<Skeleton className="h-[350px]" />}> <ThreatSpace3D height={350} /> </Suspense>
            </div>
          </div>
        </ErrorBoundary>

        <ErrorBoundary>
          <div className="glass">
            <div className="p-4 border-b border-white/5 bg-black/20">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 tracking-wide">
                <Clock className="h-4 w-4 text-orange-400" /> ATTACK RHYTHM
              </h3>
            </div>
            <div className="p-2">
              <Suspense fallback={<Skeleton className="h-[350px]" />}> <AttackBar3D height={350} /> </Suspense>
            </div>
          </div>
        </ErrorBoundary>
      </motion.div>

      {/* ── INCIDENT LEDGER ── */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, delay: 0.2, type: "spring" }}
        className="glass overflow-hidden"
      >
        <div className="p-4 border-b border-white/5 bg-black/20 flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 tracking-wide">
            <FileTextIcon className="h-4 w-4 text-slate-400" /> RECENT INCIDENTS
          </h3>
          <Link to="/incidents" className="text-[10px] font-semibold text-cyan-400 hover:text-cyan-300 transition-colors uppercase tracking-widest">
            View Ledger →
          </Link>
        </div>
        
        {data.recent_incidents.length === 0 ? (
          <div className="p-8">
            <EmptyState icon={<ShieldCheck className="h-8 w-8 text-green-500/50" />} title="Zero Active Incidents" description="Network parameters operating within normal thresholds." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base w-full">
              <thead>
                <tr>
                  <th>INCIDENT_ID</th>
                  <th>CLASSIFICATION</th>
                  <th>SEVERITY</th>
                  <th>STATUS</th>
                  <th>RISK_INDEX</th>
                  <th>DATETIME</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_incidents.map((inc) => (
                  <tr key={inc.id} className="cursor-pointer group" onClick={() => navigate(`/incidents?open=${inc.id}`)}>
                    <td className="font-mono text-xs text-cyan-400/80 group-hover:text-cyan-400">{inc.incident_id}</td>
                    <td className="max-w-[260px] truncate font-medium text-slate-300 group-hover:text-white transition-colors">{inc.title}</td>
                    <td><SeverityBadge severity={inc.severity} /></td>
                    <td><StatusBadge status={inc.status} /></td>
                    <td className="font-mono text-xs">
                      {inc.risk_score != null ? (
                        <div className="flex items-center gap-2">
                          <span className={inc.risk_score > 70 ? 'text-red-400' : inc.risk_score > 40 ? 'text-orange-400' : 'text-green-400'}>
                            {Math.round(inc.risk_score)}
                          </span>
                          <span className="text-[9px] text-slate-500 uppercase">{inc.risk_label}</span>
                        </div>
                      ) : "—"}
                    </td>
                    <td className="font-mono text-[10px] text-slate-500">{new Date(inc.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

    </motion.div>
  );
}

import { useMemo, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, Bot, CheckCircle2, ChevronLeft, GitBranch, Gauge, Target,
  ListChecks, Loader2, Radar, XCircle, Activity, BrainCircuit
} from "lucide-react";
import { api, getErrorMessage } from "../../services/api";
import { useToast } from "../ui/Toast";
import { EmptyState, RiskGauge, SeverityBadge, Skeleton, StatusBadge } from "../ui";
import type { AttackGraph as AttackGraphData, InvestigationDetail, Incident, Recommendation, Risk } from "../../types";
import { motion } from "framer-motion";

type Tab = "investigation" | "graph" | "risk" | "response" | "timeline";

export default function IncidentDetail({ incidentId, backTo }: { incidentId: string; backTo?: string }) {
  const [tab, setTab] = useState<Tab>("investigation");
  const navigate = useNavigate();

  const { data: incident, isLoading } = useQuery({
    queryKey: ["incident", incidentId],
    queryFn: async () => (await api.get<Incident>(`/incidents/${incidentId}`)).data,
    refetchInterval: (q) => (q.state.data?.status === "INVESTIGATING" || q.state.data?.status === "OPEN" ? 4000 : false),
  });

  const { data: inv } = useQuery({
    queryKey: ["investigation", incidentId],
    queryFn: async () => (await api.get<InvestigationDetail>(`/investigations/${incidentId}`)).data,
    enabled: !!incident,
    refetchInterval: 4000,
    retry: false,
  });

  const { data: risk } = useQuery({
    queryKey: ["risk", incidentId],
    queryFn: async () => (await api.get<Risk>(`/risk/${incidentId}`)).data,
    enabled: !!incident,
  });

  const { data: graph } = useQuery({
    queryKey: ["attack-graph", incidentId],
    queryFn: async () => (await api.get<AttackGraphData>(`/attack-graph/${incidentId}`)).data,
    enabled: !!incident,
  });

  const { data: recs } = useQuery({
    queryKey: ["recommendations", incidentId],
    queryFn: async () => (await api.get<Recommendation[]>(`/response-recommendations/${incidentId}`)).data,
    enabled: !!incident,
  });

  if (isLoading || !incident) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 bg-white/5" />
        <Skeleton className="h-96 bg-white/5" />
      </div>
    );
  }

  const tabs: Array<{ key: Tab; label: string; icon: ReactNode }> = [
    { key: "investigation", label: "AI Investigation", icon: <BrainCircuit className="h-4 w-4" /> },
    { key: "graph", label: "Attack Graph", icon: <GitBranch className="h-4 w-4" /> },
    { key: "risk", label: "Risk Score", icon: <Gauge className="h-4 w-4" /> },
    { key: "response", label: "Response Plans", icon: <ListChecks className="h-4 w-4" /> },
    { key: "timeline", label: "Event Timeline", icon: <Activity className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <button
        onClick={() => (backTo ? navigate(backTo) : navigate("/incidents"))}
        className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-slate-500 hover:text-cyan-400 transition-colors uppercase"
      >
        <ChevronLeft className="h-4 w-4" /> Back to ledger
      </button>

      {/* Header */}
      <div className="glass p-6 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500 shadow-[0_0_15px_#06b6d4]" />
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-bold tracking-widest px-2 py-1 bg-black/40 text-cyan-400 border border-cyan-500/30 rounded">{incident.incident_id}</span>
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-wide">{incident.title}</h2>
            {incident.description && <p className="text-sm text-slate-400 leading-relaxed max-w-3xl">{incident.description}</p>}
          </div>
          
          <div className="flex items-stretch gap-2 bg-black/40 rounded-xl border border-white/5 p-2">
            <div className="text-center px-4 py-2 border-r border-white/5">
              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-slate-500 mb-1">Risk Index</p>
              <p className="font-mono text-3xl font-bold" style={{ color: (incident.risk_score ?? 0) > 60 ? "#ef4444" : "#0ea5e9" }}>
                {incident.risk_score != null ? Math.round(incident.risk_score) : "—"}
              </p>
              <p className="text-[10px] text-slate-500 uppercase mt-1 tracking-widest">{incident.risk_label ?? ""}</p>
            </div>
            <div className="text-center px-4 py-2">
              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-slate-500 mb-1">Confidence</p>
              <p className="font-mono text-3xl font-bold text-purple-400">{(incident.confidence * 100).toFixed(0)}<span className="text-sm text-purple-500">%</span></p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-px">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-bold tracking-widest uppercase transition-all border-b-2 ${
              tab === t.key
                ? "border-cyan-500 text-cyan-400 bg-cyan-500/5"
                : "border-transparent text-slate-500 hover:text-slate-300 hover:bg-white/5"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-3 pb-2">
          <Link
            to={`/incidents/${incidentId}/war-room`}
            className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-bold tracking-widest uppercase rounded border border-purple-500/50 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 hover:text-white transition-all"
          >
            <Radar className="h-3.5 w-3.5" /> War Room
          </Link>
          <Link
            to={`/attack-graph?incident=${incidentId}`}
            className="flex items-center gap-1.5 px-4 py-2 text-[10px] font-bold tracking-widest uppercase rounded border border-cyan-500/50 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 hover:text-white transition-all"
          >
            Explore Graph <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">{renderTab(tab, { inv, risk, graph, recs, incidentId })}</div>
        <div className="lg:col-span-4 space-y-6">{renderSidebar(tab, { inv, risk })}</div>
      </div>
    </div>
  );
}

function renderTab(
  tab: Tab,
  ctx: { inv?: InvestigationDetail; risk?: Risk; graph?: AttackGraphData; recs?: Recommendation[]; incidentId: string },
) {
  switch (tab) {
    case "investigation":
      return <InvestigationTab inv={ctx.inv} />;
    case "graph":
      return <GraphTab graph={ctx.graph} incidentId={ctx.incidentId} />;
    case "risk":
      return <RiskTab risk={ctx.risk} />;
    case "response":
      return <ResponseTab recs={ctx.recs} incidentId={ctx.incidentId} />;
    case "timeline":
      return <TimelineTab inv={ctx.inv} />;
  }
}

function renderSidebar(_tab: Tab, ctx: { inv?: InvestigationDetail; risk?: Risk }) {
  return (
    <>
      <div className="glass">
        <div className="p-4 border-b border-white/5 bg-black/20">
          <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2 tracking-widest uppercase">
            <BrainCircuit className="h-4 w-4 text-purple-400" /> AI Verdict
          </h3>
        </div>
        <div className="p-5">
          {ctx.inv ? (
            <div>
              <div
                className={`inline-block px-3 py-1 font-mono text-xs font-bold tracking-widest rounded border ${
                  ctx.inv.investigation.verdict?.startsWith("HIGH")
                    ? "border-red-500/40 bg-red-500/10 text-red-400"
                    : ctx.inv.investigation.verdict?.startsWith("SUSPICIOUS")
                      ? "border-orange-500/40 bg-orange-500/10 text-orange-400"
                      : "border-green-500/40 bg-green-500/10 text-green-400"
                }`}
              >
                {ctx.inv.investigation.verdict ?? "PENDING ANALYSIS"}
              </div>
              <div className="mt-5 space-y-2">
                <div className="flex justify-between text-[10px] font-mono tracking-widest uppercase text-slate-500">
                  <span>Confidence Level</span>
                  <span className="text-cyan-400">{ctx.inv.investigation.confidence}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-500" style={{ width: `${ctx.inv.investigation.confidence}%` }} />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-xs font-mono tracking-widest uppercase text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-purple-400" /> Analysis in progress...
            </div>
          )}
        </div>
      </div>

      {ctx.risk && (
        <div className="glass">
          <div className="p-4 border-b border-white/5 bg-black/20">
            <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2 tracking-widest uppercase">
              <Gauge className="h-4 w-4 text-orange-400" /> Risk Diagnostics
            </h3>
          </div>
          <div className="p-5">
            <div className="mb-6">
              <RiskGauge score={ctx.risk.score} label={ctx.risk.severity_label} />
            </div>
            <div className="space-y-4">
              {ctx.risk.factors.map((f) => (
                <div key={f.name}>
                  <div className="mb-1.5 flex justify-between text-[10px] uppercase font-bold tracking-widest">
                    <span className="text-slate-400 truncate pr-2">{f.name}</span>
                    <span className="font-mono text-orange-400">{Math.round(f.contribution * 100)}%</span>
                  </div>
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500/70" style={{ width: `${f.contribution * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[11px] font-mono text-slate-500 leading-relaxed p-3 bg-black/40 rounded border border-white/5">
              {ctx.risk.reason}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

function InvestigationTab({ inv }: { inv?: InvestigationDetail }) {
  if (!inv) {
    return (
      <div className="glass p-12 flex flex-col items-center justify-center text-center">
        <Loader2 className="h-10 w-10 animate-spin text-purple-400 mb-4" />
        <p className="text-xs font-mono tracking-widest text-slate-400 uppercase">
          Agent correlating events & threat intelligence...
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <div className="glass p-6">
        <div className="flex gap-4">
          <div className="w-10 h-10 shrink-0 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
            <Bot className="h-5 w-5 text-purple-400" />
          </div>
          <div>
            <h4 className="text-[10px] font-bold tracking-widest text-purple-400 uppercase mb-2">Executive Summary</h4>
            <p className="text-sm leading-relaxed text-slate-300">{inv.investigation.summary}</p>
          </div>
        </div>
      </div>

      <div className="glass p-6">
        <h4 className="text-[10px] font-bold tracking-widest text-cyan-400 uppercase mb-4 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> Supported Evidence
        </h4>
        <div className="space-y-3">
          {inv.evidence.map((e, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
              key={i} className="flex flex-col gap-2 rounded bg-black/40 border border-white/5 p-4 hover:border-white/10 transition-colors"
            >
              <p className="text-xs font-medium text-slate-200">{e.description}</p>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500">SRC: {e.source}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="glass p-6">
        <h4 className="text-[10px] font-bold tracking-widest text-red-400 uppercase mb-4 flex items-center gap-2">
          <Target className="h-4 w-4" /> MITRE ATT&CK Matrix
        </h4>
        <div className="grid gap-4 sm:grid-cols-2">
          {inv.mitre_mappings.map((m, i) => (
            <motion.a
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
              key={m.technique_id}
              href={`https://attack.mitre.org/techniques/${m.technique_id}/`}
              target="_blank"
              rel="noreferrer"
              className="rounded bg-black/40 border border-white/5 p-4 hover:border-red-500/50 hover:bg-red-500/5 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-red-400 group-hover:text-red-300">{m.technique_id}</span>
                <span className="font-mono text-[10px] font-bold text-slate-500 bg-white/5 px-2 py-0.5 rounded">{(m.confidence * 100).toFixed(0)}% Match</span>
              </div>
              <p className="text-sm font-bold text-white mb-1">{m.name}</p>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">{m.tactic}</p>
            </motion.a>
          ))}
        </div>
      </div>
    </div>
  );
}

function GraphTab({ graph, incidentId }: { graph?: AttackGraphData; incidentId: string }) {
  if (!graph) {
    return (
      <div className="glass p-12">
        <EmptyState icon={<GitBranch className="h-12 w-12 text-slate-600" />} title="Attack Graph Unavailable" description="Reconstruction is pending investigation completion." />
      </div>
    );
  }
  const typeColors: Record<string, string> = {
    IP: "#f97316", USER: "#22d3ee", DEVICE: "#a855f7", PROCESS: "#eab308", SERVER: "#3b82f6",
    DATABASE: "#ec4899", DOMAIN: "#10b981", MALWARE: "#ef4444", TECHNIQUE: "#facc15", ASSET: "#6366f1", ATTACKER: "#ef4444",
  };
  return (
    <div className="space-y-6">
      <div className="glass p-6">
        <h4 className="text-[10px] font-bold tracking-widest text-cyan-400 uppercase mb-4">Extracted Entities</h4>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {graph.nodes.map((n) => (
            <div key={n.node_key} className="rounded bg-black/40 border border-white/5 p-3 flex flex-col gap-2">
              <span
                className="text-[9px] font-mono font-bold tracking-widest uppercase w-fit px-2 py-0.5 rounded border"
                style={{ color: typeColors[n.node_type] ?? "#94a3b8", borderColor: `${typeColors[n.node_type] ?? "#94a3b8"}44`, background: `${typeColors[n.node_type] ?? "#94a3b8"}11` }}
              >
                {n.node_type}
              </span>
              <p className="truncate font-mono text-xs font-semibold text-slate-200" title={n.label}>{n.label}</p>
            </div>
          ))}
        </div>
      </div>
      
      <div className="glass p-6">
        <h4 className="text-[10px] font-bold tracking-widest text-purple-400 uppercase mb-4">Relational Chain</h4>
        <div className="space-y-2">
          {graph.edges.map((e) => (
            <div key={e.id} className="flex items-center gap-3 rounded bg-black/40 border border-white/5 px-4 py-2 font-mono text-[10px] text-slate-400 hover:bg-white/5 transition-colors">
              <span className="text-slate-300 w-1/3 truncate text-right">{e.source_key.split(":")[1] ?? e.source_key}</span>
              <ArrowRight className="h-3 w-3 text-purple-500 shrink-0" />
              <span className="text-[9px] font-bold tracking-widest px-2 py-0.5 rounded border border-purple-500/30 bg-purple-500/10 text-purple-400 shrink-0">{e.edge_type}</span>
              <ArrowRight className="h-3 w-3 text-purple-500 shrink-0" />
              <span className="text-slate-300 w-1/3 truncate">{e.target_key.split(":")[1] ?? e.target_key}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="flex justify-end">
        <Link to={`/attack-graph?incident=${incidentId}`} className="btn-primary">
          Launch 3D Explorer <GitBranch className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function RiskTab({ risk }: { risk?: Risk }) {
  if (!risk) return <div className="glass p-6"><Skeleton className="h-64 bg-white/5" /></div>;
  return (
    <div className="glass p-8">
      <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-4">
        <h3 className="text-lg font-bold text-white tracking-widest uppercase">Risk Diagnostic Report</h3>
        <p className="font-mono text-[10px] text-slate-500 uppercase tracking-widest">Model V2 · {new Date(risk.computed_at).toLocaleString()}</p>
      </div>
      
      <div className="flex flex-col md:flex-row gap-12 items-center">
        <div className="w-64 h-64 shrink-0">
          <RiskGauge score={risk.score} label={risk.severity_label} />
        </div>
        <div className="flex-1 space-y-5 w-full">
          {risk.factors.map((f) => (
            <div key={f.name} className="bg-black/40 border border-white/5 rounded p-4">
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="font-bold tracking-widest uppercase text-slate-300">
                  {f.name} <span className="text-slate-600 font-normal">| {Math.round(f.weight * 100)}% WGT</span>
                </span>
                <span className="font-mono font-bold text-orange-400">{Math.round(f.contribution * 100)} PTS</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mb-3">
                <div className="h-full bg-orange-500" style={{ width: `${f.contribution * 100}%` }} />
              </div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 leading-relaxed border-t border-white/5 pt-2">{f.evidence}</p>
            </div>
          ))}
        </div>
      </div>
      
      <div className="mt-8 p-5 rounded bg-black/60 border border-white/10 relative overflow-hidden">
        <div className="absolute left-0 top-0 w-1 h-full bg-orange-500" />
        <h4 className="text-[10px] font-bold tracking-widest text-orange-400 uppercase mb-2">Automated Conclusion</h4>
        <p className="text-xs font-mono leading-relaxed text-slate-300">
          {risk.reason}
        </p>
      </div>
    </div>
  );
}

function ResponseTab({ recs, incidentId }: { recs?: Recommendation[]; incidentId: string }) {
  const { success, error: toastError } = useToast();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);

  if (!recs) return <div className="glass p-6"><Skeleton className="h-64 bg-white/5" /></div>;

  const decide = async (recId: string, decision: "approve" | "reject") => {
    setBusy(recId);
    try {
      const res = await api.post(`/approvals/${recId}/${decision}`, { reason: "Analyst decision from Response Center" });
      success(decision === "approve" ? "Action approved" : "Action rejected", res.data.message as string);
      queryClient.invalidateQueries({ queryKey: ["recommendations", incidentId] });
      queryClient.invalidateQueries({ queryKey: ["incident", incidentId] });
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
    } catch (err) {
      toastError("Decision failed", getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const impactColor: Record<string, string> = { HIGH: "#ef4444", MEDIUM: "#f97316", LOW: "#22c55e" };

  return (
    <div className="glass p-8">
      <div className="mb-6 border-b border-white/5 pb-4">
        <h3 className="text-lg font-bold text-white tracking-widest uppercase mb-1">Generated Response Plans</h3>
        <p className="font-mono text-[10px] text-slate-500 uppercase tracking-widest">Orchestrated by Response Agent · Execution Simulated</p>
      </div>

      <div className="space-y-4">
        {recs.map((r, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            key={r.id} className="rounded bg-black/40 border border-white/5 p-5 relative overflow-hidden"
          >
            <div className="absolute left-0 top-0 w-1 h-full" style={{ background: impactColor[r.impact] }} />
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="text-sm font-bold text-slate-100 tracking-wide uppercase">{r.action}</span>
              <span className="text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded border" style={{ color: impactColor[r.impact], borderColor: `${impactColor[r.impact]}44`, background: `${impactColor[r.impact]}11` }}>
                IMPACT {r.impact}
              </span>
              <StatusBadge status={r.status} />
            </div>
            
            {r.evidence && (
              <div className="bg-white/5 p-3 rounded mb-4">
                <p className="text-[10px] font-mono tracking-widest uppercase text-slate-400 mb-1">Supporting Context</p>
                <p className="text-xs text-slate-300 leading-relaxed">{r.evidence}</p>
              </div>
            )}
            
            {r.execution_summary && (
              <p className="mb-4 flex items-center gap-2 rounded bg-green-500/10 border border-green-500/20 px-3 py-2 text-[10px] font-mono font-bold uppercase tracking-widest text-green-400">
                <CheckCircle2 className="h-4 w-4" /> {r.execution_summary}
              </p>
            )}
            
            {r.status === "PENDING" && (
              <div className="flex gap-3 pt-3 border-t border-white/5">
                <button className="flex-1 btn-primary" disabled={busy !== null} onClick={() => decide(r.id, "approve")}>
                  {busy === r.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  AUTHORIZE ACTION
                </button>
                <button className="flex-1 btn-ghost border border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300" disabled={busy !== null} onClick={() => decide(r.id, "reject")}>
                  <XCircle className="h-4 w-4" /> ABORT
                </button>
              </div>
            )}
          </motion.div>
        ))}
        {recs.length === 0 && (
          <EmptyState icon={<ListChecks className="h-10 w-10 text-slate-600" />} title="No response plans" description="Agent found no immediate actions required." />
        )}
      </div>
    </div>
  );
}

function TimelineTab({ inv }: { inv?: InvestigationDetail }) {
  if (!inv) return <div className="glass p-12"><EmptyState icon={<Activity className="h-10 w-10 text-slate-600" />} title="Timeline compiling..." /></div>;
  const timeline = useMemo(
    () => (inv.investigation.timeline as Array<{ timestamp: string; event: string; detail?: Record<string, unknown> }>) ?? [],
    [inv],
  );
  return (
    <div className="glass p-8">
      <h3 className="text-lg font-bold text-white tracking-widest uppercase mb-6 border-b border-white/5 pb-4">Correlated Event Timeline</h3>
      {timeline.length === 0 ? (
        <EmptyState title="No timeline events recorded" />
      ) : (
        <div className="relative space-y-0 pl-6 border-l border-white/10 ml-4">
          {timeline.map((t, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              key={i} className="relative pb-8 last:pb-0"
            >
              <span className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-cyan-500 bg-black shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
              <div className="bg-black/40 border border-white/5 rounded p-4 hover:bg-white/5 transition-colors">
                <p className="font-mono text-[10px] tracking-widest text-cyan-400 mb-2">{new Date(t.timestamp).toLocaleString()}</p>
                <p className="text-sm font-bold text-white tracking-wide">{t.event}</p>
                {typeof t.detail?.source_ip === "string" && (
                  <p className="text-[10px] font-mono tracking-widest uppercase text-slate-500 mt-2 bg-white/5 w-fit px-2 py-1 rounded">
                    SRC_IP: {t.detail.source_ip}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

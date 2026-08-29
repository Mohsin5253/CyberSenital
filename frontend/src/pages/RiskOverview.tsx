import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Gauge, Target } from "lucide-react";
import { api } from "../services/api";
import { EmptyState, RiskGauge, SeverityBadge, Skeleton, StatusBadge } from "../components/ui";
import type { Incident, Paginated, Risk } from "../types";
import { motion } from "framer-motion";

export default function RiskOverview() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  const { data: incidents, isLoading: incidentsLoading } = useQuery({
    queryKey: ["incidents", "risk", page],
    queryFn: async () => (await api.get<Paginated<Incident>>("/incidents", { params: { page, page_size: 20 } })).data,
  });

  const { data: riskMap } = useQuery({
    queryKey: ["risks", incidents?.items.map((i) => i.id)],
    queryFn: async () => {
      if (!incidents?.items.length) return {} as Record<string, Risk>;
      const entries = await Promise.all(
        incidents.items.map(async (i) => {
          try {
            return [i.id, (await api.get<Risk>(`/risk/${i.id}`)).data] as const;
          } catch {
            return [i.id, null] as const;
          }
        }),
      );
      return Object.fromEntries(entries.filter(([, r]) => r)) as Record<string, Risk>;
    },
    enabled: !!incidents?.items.length,
  });

  const scoreColor = (s: number) => (s > 70 ? "#ef4444" : s > 40 ? "#f97316" : "#22c55e");
  const scoreGradient = (s: number) => (s > 70 ? "from-red-500 to-rose-600" : s > 40 ? "from-orange-500 to-amber-500" : "from-green-500 to-emerald-500");

  return (
    <div className="space-y-6">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-widest text-white uppercase flex items-center gap-3" style={{ textShadow: "0 0 20px rgba(168,85,247,0.3)" }}>
            <Gauge className="h-6 w-6 text-purple-400" /> Global Risk Diagnostics
          </h1>
          <p className="mt-1 text-xs text-purple-400 font-mono tracking-wider uppercase">
            Explainable AI Scoring · Weight Distribution Matrix
          </p>
        </div>
        <div className="flex gap-2">
          <div className="glass px-4 py-2 text-[10px] font-mono text-slate-400 flex items-center gap-2 tracking-widest uppercase">
            <span className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" /> CRITICAL
          </div>
          <div className="glass px-4 py-2 text-[10px] font-mono text-slate-400 flex items-center gap-2 tracking-widest uppercase">
            <span className="h-2 w-2 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316]" /> ELEVATED
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {incidentsLoading && !incidents ? (
          [...Array(4)].map((_, i) => <Skeleton key={i} className="h-64 bg-white/5 glass" />)
        ) : incidents?.items.map((inc, i) => {
          const risk = riskMap?.[inc.id];
          return (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={inc.id}
              className="glass p-6 cursor-pointer group hover:border-white/10 transition-colors relative overflow-hidden"
              onClick={() => navigate(`/incidents/${inc.id}`)}
            >
              {risk && <div className="absolute top-0 left-0 w-1 h-full" style={{ background: scoreColor(risk.score) }} />}
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-mono tracking-widest text-purple-400 uppercase bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/30">
                      {inc.incident_id}
                    </span>
                    <SeverityBadge severity={inc.severity} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-100 group-hover:text-white transition-colors">{inc.title}</h3>
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1"><Target className="inline h-3 w-3 mr-1" />{inc.category}</p>
                </div>
                <StatusBadge status={inc.status} />
              </div>

              {risk ? (
                <div className="flex flex-col sm:flex-row gap-6 items-center">
                  <div className="w-40 h-40 shrink-0">
                    <RiskGauge score={risk.score} label={risk.severity_label} />
                  </div>
                  <div className="flex-1 w-full space-y-3">
                    <div className="mb-4 flex items-center justify-between border-b border-white/5 pb-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Model Confidence</span>
                      <span className="text-xs font-bold text-cyan-400">{(risk.confidence * 100).toFixed(0)}%</span>
                    </div>
                    
                    <div className="space-y-2">
                      {risk.factors.slice(0, 3).map((f) => (
                        <div key={f.name}>
                          <div className="flex justify-between text-[9px] font-bold tracking-widest uppercase mb-1">
                            <span className="text-slate-400 truncate pr-2 w-32">{f.name}</span>
                            <span className="font-mono text-slate-300">{Math.round(f.contribution * 100)} PTS</span>
                          </div>
                          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/5">
                            <div className={`h-full bg-gradient-to-r ${scoreGradient(risk.score)}`} style={{ width: `${f.contribution * 100}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <p className="mt-4 text-[10px] font-mono leading-relaxed text-slate-500 line-clamp-2 italic border-l border-white/10 pl-3">
                      {risk.reason}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex gap-6 items-center h-40">
                  <Skeleton className="w-32 h-32 rounded-full bg-white/5 shrink-0" />
                  <div className="flex-1 space-y-3">
                    <Skeleton className="h-4 w-full bg-white/5" />
                    <Skeleton className="h-4 w-3/4 bg-white/5" />
                    <Skeleton className="h-4 w-1/2 bg-white/5" />
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {incidents && incidents.items.length === 0 && (
        <div className="glass p-16 flex justify-center">
          <EmptyState icon={<Gauge className="h-12 w-12 text-slate-600" />} title="No incidents to score" description="The risk computation engine is idle." />
        </div>
      )}

      {incidents && incidents.pages > 1 && (
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 bg-black/40 p-4 border-t border-white/5">
          <span>PAGE {incidents.page} OF {incidents.pages}</span>
          <div className="flex gap-2">
            <button className="btn-ghost disabled:opacity-30 disabled:hover:bg-transparent" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← PREV</button>
            <button className="btn-ghost disabled:opacity-30 disabled:hover:bg-transparent" disabled={page >= incidents.pages} onClick={() => setPage((p) => p + 1)}>NEXT →</button>
          </div>
        </div>
      )}
    </div>
  );
}

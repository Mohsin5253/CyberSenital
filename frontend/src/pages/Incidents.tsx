import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Radar, Siren, ShieldCheck, Filter } from "lucide-react";
import { api } from "../services/api";
import IncidentDetail from "../components/incident/IncidentDetail";
import { EmptyState, SeverityBadge, Skeleton, StatusBadge } from "../components/ui";
import type { Incident, Paginated } from "../types";
import { motion } from "framer-motion";

export default function Incidents() {
  const [params] = useSearchParams();
  const { id } = useParams();
  const openId = id ?? params.get("open");

  if (openId) return <IncidentDetail incidentId={openId} />;
  return <IncidentList />;
}

function IncidentList() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["incidents", page, status, severity],
    queryFn: async () => {
      const params: Record<string, string | number> = { page, page_size: 20 };
      if (status) params.status = status;
      if (severity) params.severity = severity;
      return (await api.get<Paginated<Incident>>("/incidents", { params })).data;
    },
  });

  return (
    <div className="space-y-6">
      
      {/* ── HEADER ── */}
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-widest text-white uppercase" style={{ textShadow: "0 0 20px rgba(168,85,247,0.3)" }}>
            Incident Ledger
          </h1>
          <p className="mt-1 text-xs text-purple-400 font-mono tracking-wider uppercase">
            Correlated Attack Chains & Threat Records
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="glass flex items-center px-3 py-1.5 gap-3 h-10">
            <Filter className="h-4 w-4 text-slate-500" />
            <select className="bg-transparent border-none text-xs text-slate-300 font-mono focus:ring-0 cursor-pointer outline-none uppercase tracking-wider" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="" className="bg-black">ALL STATUSES</option>
              {["OPEN", "INVESTIGATING", "CONTAINED", "RESOLVED", "CLOSED"].map((s) => <option key={s} className="bg-black">{s}</option>)}
            </select>
          </div>
          <div className="glass flex items-center px-3 py-1.5 gap-3 h-10">
            <ShieldCheck className="h-4 w-4 text-slate-500" />
            <select className="bg-transparent border-none text-xs text-slate-300 font-mono focus:ring-0 cursor-pointer outline-none uppercase tracking-wider" value={severity} onChange={(e) => { setSeverity(e.target.value); setPage(1); }}>
              <option value="" className="bg-black">ALL SEVERITIES</option>
              {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((s) => <option key={s} className="bg-black">{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="glass overflow-hidden relative min-h-[400px] flex flex-col">
        {isLoading && !data ? (
          <div className="space-y-2 p-6">{[...Array(8)].map((_, i) => <Skeleton key={i} className="h-12 bg-white/5" />)}</div>
        ) : !data || data.items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center p-12">
            <EmptyState icon={<Siren className="h-12 w-12 text-slate-600" />} title="Zero incidents detected" description="Network perimeters are secure." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base w-full">
              <thead className="bg-black/40">
                <tr>
                  <th>INCIDENT_ID</th>
                  <th>CLASSIFICATION</th>
                  <th>SEVERITY</th>
                  <th>STATUS</th>
                  <th>RISK_INDEX</th>
                  <th>DATETIME</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((inc, i) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    key={inc.id} 
                    className="cursor-pointer group hover:bg-white/5 transition-colors" 
                    onClick={() => (window.location.href = `/incidents/${inc.id}`)}
                  >
                    <td className="font-mono text-xs text-purple-400 group-hover:text-purple-300">{inc.incident_id}</td>
                    <td className="max-w-[280px] truncate font-medium text-slate-300 group-hover:text-white transition-colors">{inc.title}</td>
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
                    <td className="whitespace-nowrap font-mono text-[10px] text-slate-500 group-hover:text-slate-400">{new Date(inc.created_at).toLocaleString()}</td>
                    <td>
                      <Link to={`/incidents/${inc.id}/war-room`} onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1.5 w-fit rounded border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-[10px] font-mono tracking-widest font-semibold text-purple-400 hover:bg-purple-500/20 hover:text-white hover:border-purple-500/50 transition-all uppercase">
                        <Radar className="h-3 w-3" /> War Room
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.items.length > 0 && (
          <div className="mt-auto p-4 border-t border-white/5 bg-black/40 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>PAGE {data.page} OF {data.pages} <span className="mx-2 text-slate-700">|</span> {data.total} INCIDENTS</span>
            <div className="flex gap-2">
              <button 
                className="btn-ghost disabled:opacity-30 disabled:hover:bg-transparent" 
                disabled={page <= 1} 
                onClick={() => setPage((p) => p - 1)}
              >
                ← PREV
              </button>
              <button 
                className="btn-ghost disabled:opacity-30 disabled:hover:bg-transparent" 
                disabled={page >= data.pages} 
                onClick={() => setPage((p) => p + 1)}
              >
                NEXT →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

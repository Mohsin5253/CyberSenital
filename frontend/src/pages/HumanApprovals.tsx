import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ListChecks, Loader2, XCircle, ShieldAlert } from "lucide-react";
import { api, getErrorMessage } from "../services/api";
import { useSocket } from "../contexts/WebSocketContext";
import { useToast } from "../components/ui/Toast";
import { EmptyState, SeverityBadge, Skeleton, StatusBadge } from "../components/ui";
import type { Approval } from "../types";
import { motion } from "framer-motion";

export default function HumanApprovals() {
  const [filter, setFilter] = useState("PENDING");
  const { success, error: toastError } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["approvals", filter],
    queryFn: async () => (await api.get<Approval[]>("/approvals", { params: { status: filter } })).data,
    refetchInterval: filter === "PENDING" ? 5000 : false,
  });

  const { on } = useSocket();
  useEffect(() => {
    return on("new_incident", () => queryClient.invalidateQueries({ queryKey: ["approvals"] }));
  }, [on, queryClient]);

  const decide = async (id: string, decision: "approve" | "reject") => {
    setBusy(id);
    try {
      const res = await api.post(`/approvals/${id}/${decision}`, { reason: "Analyst decision" });
      success(decision === "approve" ? "Approved" : "Rejected", res.data.message as string);
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
      queryClient.invalidateQueries({ queryKey: ["incidents"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } catch (err) {
      toastError("Failed", getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-widest text-white uppercase flex items-center gap-3" style={{ textShadow: "0 0 20px rgba(168,85,247,0.3)" }}>
            <ShieldAlert className="h-6 w-6 text-purple-400" /> Human Authorization
          </h1>
          <p className="mt-1 text-xs text-purple-400 font-mono tracking-wider uppercase">
            High-impact response actions pending manual override
          </p>
        </div>
        <div className="glass flex items-center px-3 py-1.5 gap-3 h-10">
          <ListChecks className="h-4 w-4 text-slate-500" />
          <select className="bg-transparent border-none text-xs text-slate-300 font-mono focus:ring-0 cursor-pointer outline-none uppercase tracking-wider" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {["PENDING", "APPROVED", "REJECTED"].map((s) => <option key={s} className="bg-black">{s}</option>)}
          </select>
        </div>
      </div>

      <div className="glass relative overflow-hidden min-h-[400px]">
        {isLoading && !data ? (
          <div className="space-y-2 p-6">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 bg-white/5" />)}</div>
        ) : !data || data.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 h-full text-center">
            <EmptyState
              icon={<ListChecks className="h-12 w-12 text-slate-600" />}
              title="No Authorization Requests"
              description={filter === "PENDING" ? "Agent is not currently awaiting manual intervention." : "No records found in the specified queue."}
            />
          </div>
        ) : (
          <div className="grid gap-4 p-6">
            {data.map((a, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={a.id} 
                className="rounded bg-black/40 border border-white/5 p-5 relative overflow-hidden group hover:border-white/10 transition-colors"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-purple-500/50" />
                
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <StatusBadge status={a.status} />
                  {a.incident_severity && <SeverityBadge severity={a.incident_severity} />}
                  <span className="text-sm font-bold text-white tracking-wide uppercase">{a.recommendation_action ?? "Execute Action"}</span>
                  {a.incident_title && (
                    <button
                      onClick={() => navigate(`/incidents/${a.incident_id}`)}
                      className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 hover:text-cyan-300 hover:underline border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 rounded transition-colors"
                    >
                      Ref: {a.incident_title}
                    </button>
                  )}
                </div>
                
                <div className="flex flex-wrap items-center gap-5 text-[10px] font-mono text-slate-500 uppercase tracking-widest bg-white/5 p-3 rounded">
                  <span className="flex items-center gap-2">Initiated By <span className="text-slate-300 font-bold">{a.requested_by}</span></span>
                  <span className="text-slate-400">{new Date(a.created_at).toLocaleString()}</span>
                  {a.decision_by && <span className="flex items-center gap-2">Authorized By <span className="text-purple-400">{a.decision_by}</span></span>}
                  {a.reason && <span className="text-slate-400 px-2 py-0.5 bg-black/40 border border-white/5 rounded">"{a.reason}"</span>}
                </div>
                
                {a.status === "PENDING" && (
                  <div className="mt-4 flex gap-3 pt-4 border-t border-white/5">
                    <button className="btn-primary" disabled={busy !== null} onClick={() => decide(a.id, "approve")}>
                      {busy === a.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                      AUTHORIZE EXECUTION
                    </button>
                    <button className="btn-ghost border border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300" disabled={busy !== null} onClick={() => decide(a.id, "reject")}>
                      <XCircle className="h-4 w-4" /> DENY & ABORT
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

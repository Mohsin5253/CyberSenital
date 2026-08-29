import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Shield, ShieldCheck, ShieldAlert, Lock, Ban, Radar, Flame, Activity, Bug, Loader2 } from "lucide-react";
import { api, getErrorMessage } from "../services/api";
import { Skeleton } from "../components/ui";
import type { FirewallBlock, FirewallLayer, FirewallSummary } from "../types";
import { motion } from "framer-motion";

const LAYER_ICONS: Record<string, React.ReactNode> = {
  REQUEST_ID: <Activity className="h-4 w-4" />,
  BODY_LIMIT: <Ban className="h-4 w-4" />,
  WAF_PAYLOAD: <Flame className="h-4 w-4" />,
  SECURITY_HDR: <ShieldCheck className="h-4 w-4" />,
  RATE_LIMIT: <Lock className="h-4 w-4" />,
  IP_WATCH: <Radar className="h-4 w-4" />,
  MALWARE_GUARD: <Bug className="h-4 w-4" />,
  BRUTE_GUARD: <Shield className="h-4 w-4" />,
};

export default function DefenseCenter() {
  const { data, isLoading } = useQuery({
    queryKey: ["firewall"],
    queryFn: async () => (await api.get<FirewallSummary>("/security/firewall")).data,
  });
  const { data: blockData } = useQuery({
    queryKey: ["firewall-blocks"],
    queryFn: async () => (await api.get<{ blocks: FirewallBlock[] }>("/security/firewall/blocks")).data,
    refetchInterval: 15000,
  });
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const testMalwareGuard = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await api.post("/security/firewall/test-malware", { note: "firewall test", hash: "44d88612fea8a8f36de82e1278abb02f" });
      setTestResult(`No block: ${(res.data as { hint?: string }).hint ?? "request passed through"}`);
    } catch (err) {
      const resp = (err as { response?: { status?: number; data?: { detail?: string } } }).response;
      if (resp && resp.status === 403) {
        setTestResult(`Blocked — HTTP 403: ${resp.data?.detail ?? "Request references known malware indicator"}`);
      } else {
        setTestResult(`Request failed: ${getErrorMessage(err)}`);
      }
    } finally {
      setTesting(false);
    }
  };

  if (isLoading || !data) {
    return <div className="grid gap-6 md:grid-cols-2"><Skeleton className="h-40 bg-white/5" /><Skeleton className="h-40 bg-white/5" /><Skeleton className="h-64 md:col-span-2 bg-white/5" /></div>;
  }

  const maxBlocked = Math.max(1, ...data.layers.map((l) => l.blocked));
  const active = data.layers.filter((l) => l.status === "ACTIVE").length;
  const layerColor = (layer: string) => data.layers.find((l) => l.layer === layer)?.color ?? "#94a3b8";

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
      <motion.div variants={fadeInUp} className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-widest text-white uppercase flex items-center gap-3" style={{ textShadow: "0 0 20px rgba(6,182,212,0.3)" }}>
            <Shield className="h-6 w-6 text-cyan-400" /> Perimeter Defense Center
          </h1>
          <p className="mt-1 text-xs text-cyan-400 font-mono tracking-wider uppercase">
            Defense-in-depth firewall · Layered Access Control
          </p>
        </div>
        
        <button 
          className="glass px-4 py-2 text-[10px] font-bold tracking-widest uppercase flex items-center gap-2 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors"
          onClick={testMalwareGuard} 
          disabled={testing}
        >
          {testing ? <Loader2 className="h-4 w-4 animate-spin text-cyan-400" /> : <Bug className="h-4 w-4 text-cyan-400" />}
          Trigger Malware Guard Test
        </button>
      </motion.div>

      {testResult && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-3 rounded p-4 text-xs font-mono uppercase tracking-widest border ${testResult.startsWith("Blocked") ? "border-red-500/50 bg-red-500/10 text-red-400" : "border-white/10 bg-black/40 text-slate-300"}`}
        >
          <ShieldAlert className={`h-5 w-5 shrink-0 ${testResult.startsWith("Blocked") ? "text-red-400" : "text-slate-500"}`} />
          <span>{testResult}</span>
        </motion.div>
      )}

      {/* Protection overview */}
      <motion.div variants={fadeInUp} className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Active Layers", value: `${active}/${data.layers.length}`, color: "#22c55e", shadow: "rgba(34,197,94,0.3)" },
          { label: "Requests Inspected", value: data.total_requests.toLocaleString(), color: "#06b6d4", shadow: "rgba(6,182,212,0.3)" },
          { label: "Threats Blocked", value: data.total_blocked.toLocaleString(), color: "#ef4444", shadow: "rgba(239,68,68,0.3)" },
          { label: "Protection Level", value: "DEFENSE-IN-DEPTH", color: "#a855f7", shadow: "rgba(168,85,247,0.3)" },
        ].map((k, i) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            key={k.label} 
            className="glass p-5 relative overflow-hidden group hover:border-white/10 transition-colors"
          >
            <div className="absolute top-0 left-0 w-1 h-full" style={{ background: k.color }} />
            <p className="text-[10px] font-bold tracking-widest uppercase text-slate-500 mb-2">{k.label}</p>
            <p className="font-mono text-2xl font-bold" style={{ color: k.color, textShadow: `0 0 15px ${k.shadow}` }}>
              {k.value}
            </p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6, type: "spring" }}
        className="grid lg:grid-cols-2 gap-6"
      >
        {/* Layered stack */}
        <div className="glass p-6">
          <div className="mb-6 border-b border-white/5 pb-4">
            <h3 className="text-lg font-bold text-white tracking-widest uppercase">Firewall Layers</h3>
            <p className="font-mono text-[10px] text-slate-500 uppercase tracking-widest">Multi-stage Request Pipeline</p>
          </div>
          
          <div className="space-y-4">
            {data.layers.map((layer: FirewallLayer, idx: number) => (
              <div key={layer.layer} className="flex items-center gap-4 rounded border border-white/5 bg-black/40 p-4 hover:bg-white/5 transition-colors relative overflow-hidden">
                <div className="absolute left-0 top-0 h-full w-1" style={{ background: layer.color }} />
                
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border" style={{ background: `${layer.color}15`, color: layer.color, borderColor: `${layer.color}30` }}>
                  {LAYER_ICONS[layer.layer] ?? <Shield className="h-5 w-5" />}
                </div>
                
                <div className="w-8 shrink-0 text-center font-mono text-[10px] text-slate-600 font-bold border-r border-white/10 py-1">
                  L{idx + 1}
                </div>
                
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-bold text-white tracking-wide">{layer.name}</p>
                    <span className="px-2 py-0.5 rounded border border-green-500/30 bg-green-500/10 text-[9px] font-bold tracking-widest text-green-400 uppercase">
                      {layer.status}
                    </span>
                  </div>
                  <p className="truncate text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-3">{layer.description}</p>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${(layer.blocked / maxBlocked) * 100}%`, background: layer.color }} />
                    </div>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 shrink-0">
                      <span className="text-red-400 font-bold">{layer.blocked}</span> BLK <span className="text-slate-700 mx-1">|</span>
                      <span className="text-green-400 font-bold">{layer.passed}</span> PASS
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Block log */}
        <div className="glass p-6">
          <div className="mb-6 border-b border-white/5 pb-4">
            <h3 className="text-lg font-bold text-white tracking-widest uppercase">Live Intercept Log</h3>
            <p className="font-mono text-[10px] text-slate-500 uppercase tracking-widest">
              {blockData?.blocks.length ?? 0} RECENT BLOCKS · 15S TELEMETRY SYNC
            </p>
          </div>
          
          {!blockData || blockData.blocks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center border border-white/5 bg-black/40 rounded">
              <ShieldCheck className="h-12 w-12 text-slate-600 mb-4" />
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest max-w-[200px]">
                Perimeter secure. No intercepts recorded in current window.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-base w-full">
                <thead className="bg-black/40">
                  <tr>
                    <th>TIMESTAMP</th>
                    <th>LAYER</th>
                    <th>TARGET</th>
                    <th>INDICATOR</th>
                    <th>SOURCE_IP</th>
                  </tr>
                </thead>
                <tbody>
                  {blockData.blocks.map((b, i) => (
                    <motion.tr 
                      initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                      key={i} className="hover:bg-white/5 transition-colors group cursor-default"
                      title={b.detail}
                    >
                      <td className="whitespace-nowrap font-mono text-[10px] text-slate-500">
                        {new Date(b.ts * 1000).toLocaleTimeString()}
                      </td>
                      <td>
                        <span className="px-2 py-0.5 rounded border font-mono text-[9px] font-bold tracking-widest" style={{ color: layerColor(b.layer), borderColor: `${layerColor(b.layer)}44`, background: `${layerColor(b.layer)}11` }}>
                          {b.layer}
                        </span>
                      </td>
                      <td className="font-mono text-[10px] text-slate-300">
                        <span className="text-cyan-400 font-bold mr-2">{b.method}</span>
                        <span className="truncate max-w-[100px] inline-block align-bottom">{b.path}</span>
                      </td>
                      <td className="font-mono text-[10px] text-red-400 font-bold">{b.indicator ?? "—"}</td>
                      <td className="font-mono text-[10px] text-purple-400">{b.source_ip}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

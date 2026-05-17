import React, { useState, useEffect, useRef } from 'react';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, Cell } from 'recharts';
import { Activity, Radio, AlertCircle, ShieldCheck, Server, ArrowUpRight, Clock, Zap, ArrowRight, Bell } from 'lucide-react';
import { cn } from '../lib/utils';
import { detectAnomaliesDP } from '../lib/algorithms/dpAnomalyDetection';

interface LatencyData {
  time: string;
  latency_ms: number;
  jitter: number;
  spikeIntensity: number;
}

interface Alert {
  id: string;
  severity: 'critical' | 'warn' | 'info';
  message: string;
  timestamp: string;
}

export const NetworkLatencyDashboard: React.FC = () => {
  const [data, setData] = useState<LatencyData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [dpMetrics, setDpMetrics] = useState({ minCost: 0, seed: 424242, flow: ['Node-F', 'Node-B', 'Node-C', 'Node-F', 'Node-A'] });

  const dataRef = useRef<LatencyData[]>([]);
  const alertsRef = useRef<Alert[]>([
    { id: '1', severity: 'info', message: 'BGP session established with AS65001', timestamp: '14:02:11' },
    { id: '2', severity: 'warn', message: 'Spike in jitter detected on Edge Node 04', timestamp: '14:05:32' },
  ]);

  // Simulate real-time data flow without React functional updater side-effects!
  useEffect(() => {
    const historical: LatencyData[] = Array.from({ length: 50 }).map((_, i) => {
      const lat = 15 + Math.random() * 10;
      return {
        time: new Date(Date.now() - (50 - i) * 1000).toLocaleTimeString([], { hour12: false, second: '2-digit', minute: '2-digit' }),
        latency_ms: lat,
        jitter: Math.random() * 4,
        spikeIntensity: Math.max(0, lat - 40)
      };
    });
    
    dataRef.current = historical;
    setData(historical);
    setAlerts(alertsRef.current);

    const interval = setInterval(() => {
      const prev = dataRef.current;
      const next = [...prev.slice(1)];
      const lastBase = next.length > 0 ? next[next.length - 1].latency_ms : 30;
      
      const isTrafficInjectedSpike = Math.random() > 0.9;
      const newLatency = isTrafficInjectedSpike 
        ? 90 + Math.random() * 80 
        : Math.max(10, Math.min(80, lastBase + (Math.random() - 0.5) * 10));

      next.push({
        time: new Date().toLocaleTimeString([], { hour12: false, second: '2-digit', minute: '2-digit' }),
        latency_ms: newLatency,
        jitter: Math.random() * 5,
        spikeIntensity: 0 // to be computed
      });

      // Run O(N) DP algorithm over the entire sequence
      const latenciesArray = next.map(d => d.latency_ms);
      const { path: anomalyPath, minCost } = detectAnomaliesDP(latenciesArray);

      // Update spikes purely based on DP results
      for (let i = 0; i < next.length; i++) {
        next[i].spikeIntensity = anomalyPath[i] ? Math.max(10, next[i].latency_ms - 40) : 0;
      }

      const isLatestAnomaly = anomalyPath[anomalyPath.length - 1];

      // Mutate refs cleanly
      dataRef.current = next;
      setData(next);
      setDpMetrics(prev => ({ ...prev, minCost }));

      // Separate side-effect completely from data state setter
      if (isLatestAnomaly && Math.random() > 0.4) {
        const newAlert: Alert = {
          id: Math.random().toString(),
          severity: 'critical',
          message: `DP ALGORITHM: Spike classification ${newLatency.toFixed(1)}ms matching sequence anomaly`,
          timestamp: new Date().toLocaleTimeString([], { hour12: false, second: '2-digit', minute: '2-digit' })
        };
        const nextAlerts = [newAlert, ...alertsRef.current].slice(0, 15);
        alertsRef.current = nextAlerts;
        setAlerts(nextAlerts);
      }

    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const latest = data[data.length - 1] || { latency_ms: 0, jitter: 0 };
  const avgLatency = data.reduce((acc, curr) => acc + curr.latency_ms, 0) / (data.length || 1);

  return (
    <div className="flex-1 bg-slate-900 border-l border-slate-800 text-slate-200 p-6 overflow-y-auto w-full h-full">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3 text-white">
            <Radio className="text-blue-500 animate-pulse w-6 h-6" />
            Global Network Telemetry
          </h1>
          <p className="text-sm text-slate-400 mt-1 uppercase tracking-wider font-semibold">Real-time edge monitor & latency analyzer</p>
        </div>
        <div className="flex Items-center gap-4 text-sm font-mono bg-slate-800 border border-slate-700 p-3 rounded-lg shadow-inner">
          <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> CORE SYSTEM ONLINE</span>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Current Latency", value: `${latest.latency_ms.toFixed(1)} ms`, icon: <Activity className="text-emerald-400 w-5 h-5"/>, note: "Avg ~" + avgLatency.toFixed(1) + "ms" },
          { label: "Jitter", value: `${latest.jitter.toFixed(2)} ms`, icon: <Clock className="text-amber-400 w-5 h-5"/>, note: "P99 < 5ms" },
          { label: "Packet Loss", value: "0.001 %", icon: <ShieldCheck className="text-blue-400 w-5 h-5"/>, note: "Within tolerance" },
          { label: "Active Nodes", value: "2,042", icon: <Server className="text-purple-400 w-5 h-5"/>, note: "99.99% Uptime" }
        ].map((kpi, idx) => (
          <div key={idx} className="bg-slate-800/60 border border-slate-700 p-4 rounded-xl shadow-md hover:bg-slate-800 transition">
            <div className="flex items-start justify-between mb-2">
              <span className="text-xs uppercase font-semibold text-slate-400 tracking-wider">{kpi.label}</span>
              {kpi.icon}
            </div>
            <div className="text-2xl font-black text-white tracking-tight">{kpi.value}</div>
            <div className="text-xs text-slate-500 mt-2 font-mono">{kpi.note}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Main Area Chart for Latency */}
        <div className="lg:col-span-2 bg-slate-800/50 border border-slate-700 rounded-xl p-5 shadow-lg flex flex-col h-[350px]">
          <h2 className="text-sm uppercase font-bold text-slate-300 mb-6 flex items-center gap-2">
            <ArrowUpRight className="text-slate-500 w-4 h-4" /> 
            Live Latency & Jitter Series (Global AVG)
          </h2>
          <div className="flex-1 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{fontSize: 10}} minTickGap={30} />
                <YAxis stroke="#64748b" tick={{fontSize: 10}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '10px', marginBottom: '4px' }}
                />
                <Area type="monotone" dataKey="latency_ms" name="Latency (ms)" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorLatency)" />
                <Line type="monotone" dataKey="jitter" name="Jitter (ms)" stroke="#f59e0b" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dedicated Spikes Bar Chart */}
        <div className="lg:col-span-1 bg-slate-800/50 border border-slate-700 rounded-xl p-5 shadow-lg flex flex-col h-[350px]">
          <h2 className="text-sm uppercase font-bold text-slate-300 mb-6 flex items-center gap-2">
            <Zap className="text-amber-500 w-4 h-4" /> 
            Network Anomaly & Spikes
          </h2>
          <div className="flex-1 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{fontSize: 10}} minTickGap={30} />
                <YAxis stroke="#64748b" tick={{fontSize: 10}} />
                <Tooltip 
                  cursor={{fill: '#1e293b'}} 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '10px' }}
                />
                <Bar dataKey="spikeIntensity" name="Spike Intensity">
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.spikeIntensity > 40 ? '#ef4444' : entry.spikeIntensity > 10 ? '#f59e0b' : '#334155'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex gap-4 text-[10px] text-slate-400 justify-center">
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-[#334155]"></span> Normal</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-amber-500"></span> Elevated</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-red-500"></span> Critical Node Spike</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts Panel */}
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-5 shadow-lg h-[260px] flex flex-col">
          <h2 className="text-sm uppercase font-bold text-slate-300 mb-4 flex items-center gap-2">
            <AlertCircle className="text-slate-500 w-4 h-4" /> 
            Recent Alerts
          </h2>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            {alerts.map(alert => (
              <div key={alert.id} className={cn(
                "p-3 rounded-lg border text-xs font-mono flex flex-col gap-1",
                alert.severity === 'critical' ? 'bg-rose-950/30 border-rose-900/50 text-rose-300' :
                alert.severity === 'warn' ? 'bg-amber-950/30 border-amber-900/50 text-amber-300' :
                'bg-slate-900/50 border-slate-700 text-slate-400'
              )}>
                <span className="opacity-70">{alert.timestamp}</span>
                <span className="font-semibold">{alert.message}</span>
              </div>
            ))}
            {alerts.length === 0 && <div className="text-slate-500 text-xs">No active alerts.</div>}
          </div>
        </div>

        {/* Packet Status Table */}
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-5 shadow-lg h-[260px] flex flex-col">
          <h2 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
            Packet Table
          </h2>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-400 font-semibold bg-slate-900/80 sticky top-0 backdrop-blur-md border-b border-slate-700">
                <tr>
                  <th className="px-3 py-2">Packet ID</th>
                  <th className="px-3 py-2">Source</th>
                  <th className="px-3 py-2">Destination</th>
                  <th className="px-3 py-2">Latency</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-slate-300">
                {[
                  { id: "PKT-3001", src: "Node-D", dst: "Node-E", lat: "30 ms", status: "Normal", p: "High", st: "bg-emerald-900/50 text-emerald-400 border-emerald-800" },
                  { id: "PKT-3003", src: "Node-B", dst: "Node-F", lat: "70 ms", status: "Normal", p: "High", st: "bg-emerald-900/50 text-emerald-400 border-emerald-800" },
                  { id: "PKT-3004", src: "Node-A", dst: "Node-C", lat: "30 ms", status: "Normal", p: "High", st: "bg-emerald-900/50 text-emerald-400 border-emerald-800" },
                  { id: "PKT-3007", src: "Node-F", dst: "Node-E", lat: "25 ms", status: "Normal", p: "High", st: "bg-emerald-900/50 text-emerald-400 border-emerald-800" },
                  { id: "PKT-3008", src: "Node-E", dst: "Node-C", lat: "200 ms", status: "High", p: "High", st: "bg-yellow-900/50 text-yellow-500 border-yellow-800" },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-3 py-3 font-semibold">{row.id}</td>
                    <td className="px-3 py-3">{row.src}</td>
                    <td className="px-3 py-3">{row.dst}</td>
                    <td className="px-3 py-3">{row.lat}</td>
                    <td className="px-3 py-3">
                      <span className={cn("px-2 py-0.5 rounded text-[10px] border", row.st)}>{row.status}</span>
                    </td>
                    <td className="px-3 py-3">{row.p}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Packet Flow Visualization */}
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-5 shadow-lg flex flex-col mt-6">
        <h2 className="text-sm font-bold text-slate-300 mb-4">Packet Flow Visualization</h2>
        <div className="flex flex-wrap items-center gap-3 mb-5">
          {dpMetrics.flow.map((node, i) => (
            <React.Fragment key={i}>
              <div className="px-4 py-1.5 bg-slate-800 border border-slate-600 rounded-lg text-sm font-medium text-slate-300 shadow-sm">
                {node}
              </div>
              {i < dpMetrics.flow.length - 1 && <ArrowRight className="w-4 h-4 text-slate-500" />}
            </React.Fragment>
          ))}
        </div>
        <div className="text-[11px] text-yellow-500 flex items-center gap-1.5 font-mono">
          <Bell className="w-3.5 h-3.5" />
          Simulation seed {dpMetrics.seed} | DP min cost: {dpMetrics.minCost.toFixed(2)}
        </div>
      </div>
    </div>
  );
};

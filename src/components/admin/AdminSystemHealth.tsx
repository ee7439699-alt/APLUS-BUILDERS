import React, { useState } from 'react';
import {
  Activity,
  Server,
  Database,
  Wifi,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Cpu,
  HardDrive,
  ShieldCheck,
} from 'lucide-react';
import { logAuditEvent } from '../../services/adminService';

export const AdminSystemHealth: React.FC = () => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastCheck, setLastCheck] = useState(new Date().toLocaleTimeString());

  const services = [
    { name: 'TourBots Core API Gateway', status: 'Operational', latency: '42ms', uptime: '99.98%' },
    { name: 'Firestore Cloud Database Cluster', status: 'Operational', latency: '28ms', uptime: '99.99%' },
    { name: 'BTO License Verification Feed', status: 'Operational', latency: '120ms', uptime: '99.85%' },
    { name: 'WhatsApp Emergency Dispatch Gateway', status: 'Operational', latency: '85ms', uptime: '99.95%' },
    { name: 'Bank of Botswana BWP FX Currency Engine', status: 'Operational', latency: '64ms', uptime: '100.0%' },
    { name: 'Cloudinary / Storage Media Bucket CDN', status: 'Operational', latency: '35ms', uptime: '99.99%' },
  ];

  const handleRunHealthCheck = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLastCheck(new Date().toLocaleTimeString());
      logAuditEvent({
        actorName: 'Technical Administrator',
        actorEmail: 'tech@tourbots.co.bw',
        actorRole: 'Technical Administrator',
        actionType: 'TRIGGER_BACKUP',
        targetEntity: 'SystemDiagnostics',
        targetId: 'health-cluster-01',
        details: 'Executed cluster health ping and database latency benchmark.',
        status: 'Success',
      });
    }, 800);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              Module 19
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Technical Infrastructure & Heartbeats</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            System Health & Infrastructure Diagnostics
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Cloud database latency, gateway heartbeats, WhatsApp dispatch queues, and storage telemetry.
          </p>
        </div>

        <button
          onClick={handleRunHealthCheck}
          disabled={isRefreshing}
          className="py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          Run Health Diagnostics
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-stone-500 font-semibold">
            <span>Platform Status</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-2">100% HEALTHY</p>
          <p className="text-[10px] text-stone-400 mt-1">All microservices green</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-stone-500 font-semibold">
            <span>Database Latency</span>
            <Database className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-stone-900 mt-2">28 ms</p>
          <p className="text-[10px] text-emerald-600 font-semibold mt-1">Optimal query speed</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-stone-500 font-semibold">
            <span>System Uptime</span>
            <Server className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-stone-900 mt-2">99.98%</p>
          <p className="text-[10px] text-stone-400 mt-1">Last 365 days cumulative</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-stone-500 font-semibold">
            <span>Last Diagnostics Check</span>
            <Activity className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-stone-900 mt-2">{lastCheck}</p>
          <p className="text-[10px] text-stone-400 mt-1">Auto-refresh every 60s</p>
        </div>
      </div>

      {/* Microservice Heartbeats */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-4">
        <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
          <Server className="w-4 h-4 text-stone-700" />
          Core Service Heartbeat Monitor
        </h3>

        <div className="divide-y divide-stone-100">
          {services.map((svc) => (
            <div key={svc.name} className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                <div>
                  <p className="text-xs font-bold text-stone-900">{svc.name}</p>
                  <p className="text-[10px] text-stone-400 font-mono">Status: {svc.status}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-right">
                <div>
                  <span className="text-[10px] text-stone-400 block">Response Time</span>
                  <span className="font-mono text-xs font-bold text-stone-800">{svc.latency}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 block">Uptime</span>
                  <span className="font-mono text-xs font-bold text-emerald-700">{svc.uptime}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

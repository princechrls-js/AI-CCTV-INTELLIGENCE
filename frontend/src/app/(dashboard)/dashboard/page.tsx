'use client';
import { HeroKpiGrid } from '@/src/components/dashboard/hero-kpi-grid';
import { HealthSummaryCard } from '@/src/components/dashboard/health-summary-card';
import { useLiveAlertStore } from '@/src/store/live-alert-store';
import { formatDate } from '@/src/lib/utils';
import { AlertCircle, Flame, Wind, MessageCircle, Shield } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export default function Dashboard() {
  const alerts = useLiveAlertStore(state => state.recentAlerts);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Operations Center</h1>
          <p className="text-slate-400 mt-1">Real-time emergency surveillance monitoring dashboard.</p>
        </div>
      </header>

      <HeroKpiGrid />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-black/20">
              <h2 className="text-lg font-bold flex items-center">
                <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
                Recent Emergency Activity
              </h2>
              <span className="text-xs font-mono text-slate-500">REAL-TIME BROADCAST ACTIVE</span>
            </div>
            
            <div className="divide-y divide-slate-800">
              {alerts.length === 0 ? (
                <div className="p-12 flex flex-col items-center justify-center text-slate-500">
                   <div className="w-12 h-12 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                      <AlertCircle className="opacity-20" />
                   </div>
                   <p className="text-sm font-medium">No emergency alerts in current session</p>
                </div>
              ) : (
                alerts.slice(0, 10).map((alert) => (
                  <div key={alert.id} className="p-5 flex items-center space-x-4 hover:bg-white/5 transition-colors group">
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 border",
                      alert.event_type === 'fire' ? "bg-red-500/10 border-red-500/50 text-red-500" : "bg-amber-500/10 border-amber-500/50 text-amber-500"
                    )}>
                      {alert.event_type === 'fire' ? <Flame size={20} /> : <Wind size={20} />}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-100 uppercase tracking-tight">{alert.event_type} DETECTED</p>
                      <p className="text-xs text-slate-500 truncate mt-1 font-medium">{alert.message}</p>
                    </div>

                    <div className="flex items-center space-x-6">
                      <div className="hidden sm:flex flex-col items-end">
                        <span className="text-[10px] font-mono text-slate-500">{formatDate(alert.created_at)}</span>
                        <div className="flex items-center mt-1">
                          <MessageCircle size={12} className={cn("mr-1", alert.whatsapp_status === 'sent' ? "text-emerald-500" : "text-red-500")} />
                          <span className={cn("text-[9px] uppercase font-bold tracking-widest", alert.whatsapp_status === 'sent' ? "text-emerald-500" : "text-red-500")}>
                            {alert.whatsapp_status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <HealthSummaryCard />
          
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl relative overflow-hidden group">
            <div className="absolute inset-x-0 h-[1px] bg-cyan-500/20 top-0 animate-scan pointer-events-none" />
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center">
               <Shield className="w-4 h-4 mr-2" />
               Security Posture
            </h3>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                 <span className="text-xs text-slate-400">Total Uptime</span>
                 <span className="text-xl font-bold font-mono">99.8%</span>
              </div>
              <div className="bg-black/40 h-2 rounded-full overflow-hidden border border-white/5">
                <div className="bg-cyan-500 h-full w-[99.8%] rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

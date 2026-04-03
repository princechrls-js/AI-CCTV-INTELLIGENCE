'use client';

import { useAlerts } from '@/src/hooks/use-alerts';
import { useLiveAlertStore } from '@/src/store/live-alert-store';
import { formatDate } from '@/src/lib/utils';
import { 
  AlertTriangle, 
  Flame, 
  Wind, 
  MessageCircle, 
  ExternalLink,
  Filter,
  Search,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useEffect, useState } from 'react';
import { Alert, AlertSeverity } from '@/src/types/alert';

export default function AlertsPage() {
  const { data: historicalAlerts, isLoading } = useAlerts();
  const liveAlerts = useLiveAlertStore(state => state.recentAlerts);
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>([]);
  const [severityFilter, setSeverityFilter] = useState<AlertSeverity | 'all'>('all');

  // Combine live and historical alerts, ensuring no duplicates
  useEffect(() => {
    if (historicalAlerts) {
      const combined = [...liveAlerts];
      const historicalIds = new Set(liveAlerts.map(a => a.id));
      
      historicalAlerts.forEach(alert => {
        if (!historicalIds.has(alert.id)) {
          combined.push(alert);
        }
      });
      
      const filtered = combined.filter(alert => 
        severityFilter === 'all' || alert.severity === severityFilter
      ).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      
      setFilteredAlerts(filtered);
    }
  }, [historicalAlerts, liveAlerts, severityFilter]);

  const severityColors = {
    critical: 'text-red-500 border-red-500/20 bg-red-500/10',
    high: 'text-orange-500 border-orange-500/20 bg-orange-500/10',
    medium: 'text-amber-500 border-amber-500/20 bg-amber-500/10',
    low: 'text-blue-500 border-blue-500/20 bg-blue-500/10',
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center">
            <ShieldAlert className="w-6 h-6 text-red-500 mr-3" />
            Emergency Logs
          </h1>
          <p className="text-slate-400 text-sm mt-1">Audit trail for all detected security and safety events.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Filter className={cn(
              "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors",
              severityFilter !== 'all' ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-300"
            )} />
            <select 
              className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-medium text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 appearance-none cursor-pointer transition-all hover:border-slate-700"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as any)}
            >
              <option value="all">ALL SEVERITIES</option>
              <option value="critical">CRITICAL ONLY</option>
              <option value="high">HIGH PRIORITY</option>
              <option value="medium">MEDIUM</option>
              <option value="low">LOW</option>
            </select>
          </div>

          <div className="h-9 w-[1px] bg-slate-800 hidden md:block"></div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search incidents..." 
              className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs font-medium text-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all hover:border-slate-700 w-full md:w-64"
            />
          </div>
        </div>
      </header>

      <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden shadow-2xl backdrop-blur-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/30 border-b border-slate-800">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Incident</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Severity</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Source</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Timestamp</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent animate-spin rounded-full"></div>
                      <span className="text-xs uppercase font-mono tracking-widest">Retrieving logs...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredAlerts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <p className="text-sm font-medium">No alerts found matching your criteria</p>
                  </td>
                </tr>
              ) : (
                filteredAlerts.map((alert) => (
                  <tr key={alert.id} className="group hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center border",
                          alert.event_type === 'fire' ? "bg-red-500/10 border-red-500/20 text-red-500" : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                        )}>
                          {alert.event_type === 'fire' ? <Flame size={16} /> : <Wind size={16} />}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-200 uppercase tracking-tight">{alert.event_type}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{alert.message}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 rounded text-[9px] font-bold uppercase tracking-widest border",
                        severityColors[alert.severity]
                      )}>
                        {alert.severity}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                       <p className="text-[11px] font-mono text-slate-400">CAM_ID_{alert.camera_id}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-[11px] text-slate-400 font-medium">{formatDate(alert.created_at)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <MessageCircle size={14} className={cn("mr-2", alert.whatsapp_status === 'sent' ? "text-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]" : "text-red-500")} />
                        <span className={cn("text-[10px] uppercase font-bold tracking-widest", alert.whatsapp_status === 'sent' ? "text-emerald-500" : "text-red-500")}>
                          {alert.whatsapp_status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 transition-all text-slate-500 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-lg group-hover:translate-x-1">
                        <ChevronRight size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

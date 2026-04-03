import { useAlerts } from '@/src/hooks/use-alerts';
import { formatDate, cn } from '@/src/lib/utils';
import { AlertCircle, Flame, Wind } from 'lucide-react';

export function EmergencyActivityFeed() {
  const { data: alerts } = useAlerts();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="p-6 border-b border-slate-800 bg-black/20 flex items-center justify-between">
        <h2 className="text-lg font-bold flex items-center">
          <Activity className="w-5 h-5 text-cyan-500 mr-3" />
          Recent Emergeny Activity
        </h2>
        <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Global Log</span>
      </div>

      <div className="divide-y divide-slate-800 max-h-[400px] overflow-y-auto custom-scrollbar">
        {alerts?.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm italic">
            No incidents recorded in the database.
          </div>
        ) : (
          alerts?.slice(0, 15).map(alert => (
            <div key={alert.id} className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors">
              <div className={cn(
                "p-2 rounded-lg",
                alert.event_type === 'fire' ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500"
              )}>
                {alert.event_type === 'fire' ? <Flame size={16} /> : <Wind size={16} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-200 uppercase tracking-tight">{alert.event_type} Detected</p>
                <p className="text-[10px] text-slate-500 truncate">{alert.message}</p>
              </div>
              <div className="text-[9px] font-mono text-slate-600">
                {formatDate(alert.created_at)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

import { Activity } from 'lucide-react';

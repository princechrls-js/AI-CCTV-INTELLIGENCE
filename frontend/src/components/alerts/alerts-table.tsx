'use client';
import { Alert } from '@/src/types/alert';
import { formatDate, cn } from '@/src/lib/utils';
import { Flame, Wind, Eye, CheckCircle2, XCircle } from 'lucide-react';

export function AlertsTable({ alerts }: { alerts: Alert[] }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead className="bg-black/40 border-b border-slate-800">
          <tr>
            <th className="p-5 text-xs font-bold uppercase tracking-widest text-slate-500">Incident Type</th>
            <th className="p-5 text-xs font-bold uppercase tracking-widest text-slate-500">Severity</th>
            <th className="p-5 text-xs font-bold uppercase tracking-widest text-slate-500">Confidence</th>
            <th className="p-5 text-xs font-bold uppercase tracking-widest text-slate-500">Notification</th>
            <th className="p-5 text-xs font-bold uppercase tracking-widest text-slate-500 text-right">Captured</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 font-medium">
          {alerts.map(alert => (
            <tr key={alert.id} className="hover:bg-white/5 transition-colors group cursor-pointer">
              <td className="p-5">
                <div className="flex items-center">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center mr-4",
                    alert.event_type === 'fire' ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500"
                  )}>
                    {alert.event_type === 'fire' ? <Flame size={16} /> : <Wind size={16} />}
                  </div>
                  <span className="text-slate-100 uppercase tracking-tight">{alert.event_type} DETECTED</span>
                </div>
              </td>
              <td className="p-5">
                <div className={cn(
                  "inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border",
                  alert.severity === 'critical' ? "bg-red-500/10 text-red-500 border-red-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                )}>
                  {alert.severity}
                </div>
              </td>
              <td className="p-5">
                <div className="flex flex-col">
                   <div className="text-sm font-mono">{Math.round(alert.confidence * 100)}%</div>
                   <div className="w-16 h-1 bg-slate-800 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-cyan-500" style={{ width: `${alert.confidence * 100}%` }} />
                   </div>
                </div>
              </td>
              <td className="p-5">
                <div className="flex items-center text-xs space-x-2">
                  {alert.whatsapp_status === 'sent' ? (
                    <>
                      <CheckCircle2 size={14} className="text-emerald-500" />
                      <span className="text-emerald-500 font-bold">WhatsApp Delivered</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={14} className="text-red-500" />
                      <span className="text-red-500 font-bold">Failed / Skipped</span>
                    </>
                  )}
                </div>
              </td>
              <td className="p-5 text-right">
                <div className="flex flex-col items-end">
                  <span className="text-xs text-slate-400">{formatDate(alert.created_at)}</span>
                  <button className="text-[10px] text-cyan-500 hover:text-cyan-400 mt-1 uppercase font-bold flex items-center">
                    <Eye size={12} className="mr-1" />
                    View Details
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

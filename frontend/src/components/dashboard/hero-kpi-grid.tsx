'use client';
import { useCameras } from '@/src/hooks/use-cameras';
import { useAlerts } from '@/src/hooks/use-alerts';
import { Shield, Camera, AlertTriangle, CheckCircle2 } from 'lucide-react';

export function HeroKpiGrid() {
  const { data: cameras } = useCameras();
  const { data: alerts } = useAlerts();

  const activeCameras = cameras?.filter(c => c.is_active).length || 0;
  const criticalAlerts = alerts?.filter(a => a.severity === 'critical').length || 0;

  const kpis = [
    { label: 'Total Cameras', value: cameras?.length || 0, icon: Camera, color: 'text-blue-500' },
    { label: 'Active Streams', value: activeCameras, icon: Shield, color: 'text-emerald-500' },
    { label: 'Critical Alerts', value: criticalAlerts, icon: AlertTriangle, color: 'text-red-500' },
    { label: 'System Uptime', value: '99.9%', icon: CheckCircle2, color: 'text-cyan-500' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {kpis.map((kpi) => (
        <div key={kpi.label} className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-slate-700 transition-colors group">
          <div className="flex items-center justify-between">
            <kpi.icon className={kpi.color} size={24} />
            <span className="text-2xl font-bold font-mono tracking-tight">{kpi.value}</span>
          </div>
          <p className="mt-4 text-slate-400 text-sm font-medium uppercase tracking-wider">{kpi.label}</p>
        </div>
      ))}
    </div>
  );
}

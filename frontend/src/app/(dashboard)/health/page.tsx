'use client';
import { useHealth } from '@/src/hooks/use-health';
import { Activity, ShieldCheck, Database, Zap, Cpu, Server, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export default function HealthPage() {
  const { data: health, isLoading } = useHealth();

  const services = [
    { name: 'API Server', status: health?.status === 'healthy' ? 'ok' : 'degraded', icon: Server, desc: `FastAPI running version ${health?.version || '1.0.0'}` },
    { name: 'PostgreSQL Database', status: health?.database, icon: Database, desc: 'Primary storage for configurations and auditing.' },
    { name: 'Redis Cache', status: health?.redis, icon: Zap, desc: 'Responsible for real-time alert cooldown locking.' },
    { name: 'YOLO Control Unit', status: health?.ai_model?.includes('loaded') ? 'ok' : 'failed', icon: Cpu, desc: `Integrated inference: ${health?.ai_model || 'Loading...'}` },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center">
          <Activity className="w-8 h-8 mr-4 text-cyan-500" />
          System Diagnostics
        </h1>
        <p className="text-slate-400 mt-1">Real-time infrastructure health and heartbeats.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {services.map((service) => (
          <div key={service.name} className="bg-slate-900 border border-slate-800 p-8 rounded-xl flex items-start space-x-6 relative overflow-hidden group">
            <div className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 border transition-all duration-500",
              service.status === 'ok' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border-red-500/20 text-red-500"
            )}>
              <service.icon size={32} />
            </div>
            
            <div className="flex-1">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold text-slate-100">{service.name}</h3>
                {service.status === 'ok' ? (
                  <CheckCircle2 size={18} className="text-emerald-500" />
                ) : (
                  <XCircle size={18} className="text-red-500" />
                )}
              </div>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">{service.desc}</p>
              <div className="flex items-center space-x-2 text-[10px] font-mono font-bold tracking-widest text-slate-500">
                <div className={cn("w-1.5 h-1.5 rounded-full mr-1", service.status === 'ok' ? "bg-emerald-500" : "bg-red-500")} />
                {service.status === 'ok' ? 'NOMINAL' : 'REQUIRES ATTENTION'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

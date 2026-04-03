'use client';
import { useHealth } from '@/src/hooks/use-health';
import { ShieldCheck, Database, Zap, Cpu } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export function HealthSummaryCard() {
  const { data: health, isLoading } = useHealth();

  const items = [
    { name: 'Database', status: health?.database, icon: Database },
    { name: 'Redis Cache', status: health?.redis, icon: Zap },
    { name: 'AI Controller', status: health?.ai_model, icon: Cpu },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold flex items-center">
          <ShieldCheck className="w-5 h-5 text-cyan-500 mr-2" />
          System Health
        </h2>
        {health?.status === 'healthy' ? (
          <span className="text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-bold tracking-widest">
            Optimal
          </span>
        ) : (
          <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded uppercase font-bold tracking-widest">
            Degraded
          </span>
        )}
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.name} className="flex items-center justify-between p-3 rounded-lg bg-black/40 border border-white/5">
            <div className="flex items-center text-sm font-medium text-slate-400">
              <item.icon className="w-4 h-4 mr-3" />
              {item.name}
            </div>
            <div className={cn(
              "w-2 h-2 rounded-full",
              item.status === 'ok' || (item.status?.includes('loaded'))? "bg-emerald-500 animate-pulse" : "bg-red-500"
            )} />
          </div>
        ))}
      </div>
    </div>
  );
}

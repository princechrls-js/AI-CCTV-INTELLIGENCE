'use client';
import { CameraGrid } from '@/src/components/monitoring/camera-grid';
import { Monitor, Info } from 'lucide-react';

export default function Monitoring() {
  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center">
            <Monitor className="w-8 h-8 mr-4 text-cyan-500" />
            Live Monitoring
          </h1>
          <p className="text-slate-400 mt-1">Multi-camera real-time AI analytics grid.</p>
        </div>
        
        <div className="flex items-center px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-medium text-slate-500">
          <Info className="w-4 h-4 mr-3 text-cyan-500" />
          Native browser RTSP stream support is planned for future upgrades.
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8">
        <CameraGrid />
      </div>
    </div>
  );
}

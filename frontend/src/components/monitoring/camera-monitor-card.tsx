import { Monitor, Activity, ShieldCheck, VideoOff } from 'lucide-react';
import { Camera } from '@/src/types/camera';
import { cn } from '@/src/lib/utils';

export function CameraMonitorCard({ camera }: { camera: Camera }) {
  return (
    <div className="group relative bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-cyan-500/50 transition-all duration-300">
      <div className="flex items-center justify-between p-4 bg-black/40 border-b border-slate-800">
        <div className="flex items-center">
          <div className={cn(
            "w-2 h-2 rounded-full mr-3 shadow-[0_0_8px_rgba(34,197,94,0.5)]",
            camera.status === 'running' ? "bg-emerald-500 animate-pulse" : "bg-red-500"
          )} />
          <h3 className="font-bold text-sm tracking-tight truncate max-w-[150px]">{camera.name}</h3>
        </div>
        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-tighter">
          {camera.location}
        </span>
      </div>

      <div className="relative aspect-video bg-black flex flex-col items-center justify-center overflow-hidden">
        {/* Decorative Grid Overlay */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        
        <div className="absolute inset-x-0 h-[1px] bg-cyan-500/20 top-0 animate-scan pointer-events-none" />

        <div className="z-10 flex flex-col items-center text-slate-600 transition-transform group-hover:scale-110 duration-500">
          {camera.status === 'running' ? (
            <>
              <Activity className="w-12 h-12 mb-4 opacity-50 text-cyan-500 animate-pulse" />
              <div className="flex items-center text-[10px] font-mono font-bold tracking-widest text-emerald-500 border border-emerald-500/20 px-3 py-1 rounded bg-emerald-500/5">
                ANALYSIS ACTIVE
              </div>
            </>
          ) : (
            <>
              <VideoOff className="w-12 h-12 mb-4 opacity-20" />
              <div className="text-[10px] font-mono font-bold tracking-widest text-slate-700">
                SOURCE OFFLINE
              </div>
            </>
          )}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center z-10">
          <div className="text-[9px] font-mono text-slate-500 flex items-center">
            <ShieldCheck className="w-3 h-3 mr-1 opacity-50" />
            YOLOv8-FIRE/SMOKE
          </div>
          <div className="text-[9px] font-mono text-slate-500">
            {camera.rtsp_url.substring(0, 20)}...
          </div>
        </div>
      </div>

      <div className="p-1 opacity-0 group-hover:opacity-100 transition-opacity absolute top-14 right-4 animate-in slide-in-from-right-4 duration-300">
         <div className="text-[10px] bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded border border-cyan-500/30 font-bold backdrop-blur-sm shadow-xl">
           AI INFERENCE 24/7
         </div>
      </div>
    </div>
  );
}

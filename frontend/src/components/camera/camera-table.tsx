'use client';
import { useCameras, useCameraMutations } from '@/src/hooks/use-cameras';
import { MoreHorizontal, Play, Square, Trash2, Edit, MapPin } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export function CameraTable() {
  const { data: cameras, isLoading } = useCameras();
  const { deleteCamera, startCamera, stopCamera } = useCameraMutations();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
      <table className="w-full text-left border-collapse">
        <thead className="bg-black/40 border-b border-slate-800">
          <tr>
            <th className="p-5 text-xs font-bold uppercase tracking-widest text-slate-500">Camera Name</th>
            <th className="p-5 text-xs font-bold uppercase tracking-widest text-slate-500">Location</th>
            <th className="p-5 text-xs font-bold uppercase tracking-widest text-slate-500 text-center">Status</th>
            <th className="p-5 text-xs font-bold uppercase tracking-widest text-slate-500 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 font-medium">
          {cameras?.map(camera => (
            <tr key={camera.id} className="hover:bg-white/5 transition-colors group">
              <td className="p-5">
                <div className="flex flex-col">
                  <span className="text-slate-100 font-bold tracking-tight">{camera.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono mt-0.5 truncate max-w-[200px]">{camera.rtsp_url}</span>
                </div>
              </td>
              <td className="p-5">
                <div className="flex items-center text-slate-400 text-sm">
                  <MapPin size={14} className="mr-2 opacity-50" />
                  {camera.location}
                </div>
              </td>
              <td className="p-5">
                <div className="flex justify-center">
                  <div className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                    camera.status === 'running' 
                      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                      : "bg-slate-800 text-slate-500 border-slate-700"
                  )}>
                    {camera.status}
                  </div>
                </div>
              </td>
              <td className="p-5">
                <div className="flex justify-end space-x-2">
                  {camera.status !== 'running' ? (
                    <button 
                      onClick={() => startCamera.mutate(camera.id)}
                      className="p-2 text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors"
                      title="Start Connection"
                    >
                      <Play size={18} fill="currentColor" />
                    </button>
                  ) : (
                    <button 
                      onClick={() => stopCamera.mutate(camera.id)}
                      className="p-2 text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                      title="Stop Connection"
                    >
                      <Square size={18} fill="currentColor" />
                    </button>
                  )}
                  <button className="p-2 text-slate-500 hover:text-slate-200 hover:bg-white/5 rounded-lg transition-colors">
                    <Edit size={18} />
                  </button>
                  <button 
                    onClick={() => deleteCamera.mutate(camera.id)}
                    className="p-2 text-red-500/50 hover:text-red-500 hover:bg-red-500/5 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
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

'use client';
import { useCameraMutations } from '@/src/hooks/use-cameras';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { X, Loader2, Camera, MapPin, Link as LinkIcon } from 'lucide-react';

const cameraSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  location: z.string().min(2, 'Location is too short'),
  rtsp_url: z.string().url('Invalid RTSP URL format'),
});

type FormData = z.infer<typeof cameraSchema>;

export function CameraFormDialog({ onClose }: { onClose: () => void }) {
  const { addCamera } = useCameraMutations();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(cameraSchema),
    defaultValues: {
      rtsp_url: 'rtsp://'
    }
  });

  const onSubmit = (data: FormData) => {
    addCamera.mutate(data, {
      onSuccess: () => onClose()
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-lg bg-slate-950 border border-slate-800 rounded-2xl shadow-3xl overflow-hidden glass">
        <div className="absolute inset-x-0 h-[1px] bg-cyan-500/20 top-0 animate-scan pointer-events-none" />
        
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-black/20">
          <h2 className="text-xl font-bold flex items-center">
            <Camera className="w-5 h-5 text-cyan-500 mr-3" />
            Infrastructure Registration
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-500">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Asset Designation</label>
            <div className="relative">
              <Camera className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
              <input 
                {...register('name')}
                placeholder="Warehouse Main Entrance"
                className="w-full bg-black/40 border border-slate-800 rounded-lg py-3 pl-10 pr-4 text-sm font-medium focus:border-cyan-500/50 outline-none transition-all"
              />
            </div>
            {errors.name && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Geographic Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
              <input 
                {...register('location')}
                placeholder="Floor 2, Zone B"
                className="w-full bg-black/40 border border-slate-800 rounded-lg py-3 pl-10 pr-4 text-sm font-medium focus:border-cyan-500/50 outline-none transition-all"
              />
            </div>
            {errors.location && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.location.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">RTSP Stream Protocol</label>
            <div className="relative">
              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
              <input 
                {...register('rtsp_url')}
                placeholder="rtsp://admin:pass@ip:port/stream"
                className="w-full bg-black/40 border border-slate-800 rounded-lg py-3 pl-10 pr-4 text-sm font-mono focus:border-cyan-500/50 outline-none transition-all"
              />
            </div>
            {errors.rtsp_url && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.rtsp_url.message}</p>}
          </div>

          <div className="pt-4 flex gap-4">
             <button 
               type="button"
               onClick={onClose}
               className="flex-1 bg-slate-900 hover:bg-slate-800 text-slate-100 font-bold py-3 p-3 rounded-lg border border-slate-800 transition-all text-sm"
             >
               CANCEL
             </button>
             <button 
               type="submit" 
               disabled={addCamera.isPending}
               className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black font-black py-3 rounded-lg transition-all shadow-[0_0_20px_rgba(6,182,212,0.2)] flex items-center justify-center text-sm"
             >
               {addCamera.isPending ? <Loader2 className="animate-spin" /> : 'REGISTER ASSET'}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}

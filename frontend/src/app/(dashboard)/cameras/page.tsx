'use client';
import { CameraTable } from '@/src/components/camera/camera-table';
import { Plus, Video } from 'lucide-react';

export default function CamerasPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center">
            <Video className="w-8 h-8 mr-4 text-cyan-500" />
            Infrastructure Management
          </h1>
          <p className="text-slate-400 mt-1">Configure and control your surveillance ecosystem.</p>
        </div>
        
        <button className="flex items-center px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-lg transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)]">
          <Plus size={20} className="mr-2" />
          Register New Camera
        </button>
      </header>

      <CameraTable />
    </div>
  );
}

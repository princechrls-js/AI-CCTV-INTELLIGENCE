'use client';
import { CameraMonitorCard } from './camera-monitor-card';
import { useCameras } from '@/src/hooks/use-cameras';
import { AlertCircle } from 'lucide-react';

export function CameraGrid() {
  const { data: cameras, isLoading, error } = useCameras();

  if (isLoading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
    {[1,2,3,4].map(i => <div key={i} className="aspect-video bg-slate-900 rounded-xl" />)}
  </div>;

  if (error) return <div className="flex flex-col items-center justify-center p-12 bg-red-500/5 border border-red-500/20 rounded-xl text-red-500">
    <AlertCircle className="w-12 h-12 mb-4" />
    <h3 className="text-xl font-bold">Failed to load cameras</h3>
    <p>Please check your backend connection.</p>
  </div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cameras?.map(camera => (
        <CameraMonitorCard key={camera.id} camera={camera} />
      ))}
    </div>
  );
}

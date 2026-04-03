'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.push('/dashboard');
  }, [router]);

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-slate-950 font-sans text-slate-200">
      <div className="flex flex-col items-center gap-6">
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 animate-ping rounded-full bg-cyan-500/20"></div>
          <div className="relative flex h-full w-full items-center justify-center rounded-full border-2 border-cyan-500/50 bg-slate-900 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
            <div className="h-2 w-2 animate-pulse rounded-full bg-cyan-400"></div>
          </div>
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="font-mono text-sm uppercase tracking-[0.4em] text-cyan-400">Secure Uplink</h1>
          <p className="text-[10px] uppercase tracking-widest text-slate-500">Establishing encrypted connection to Operations Center...</p>
        </div>
      </div>
    </div>
  );
}

'use client';
import { useLiveAlertStore } from '@/src/store/live-alert-store';
import { Bell, User, Wifi } from 'lucide-react';

export function TopNavbar() {
  const unreadCount = useLiveAlertStore(state => state.unreadCount);

  return (
    <header className="h-16 bg-slate-900/50 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-8 z-30">
      <div className="flex items-center space-x-6">
        <div className="flex items-center text-xs font-mono text-emerald-500 bg-emerald-500/5 px-2 py-1 rounded border border-emerald-500/20">
          <Wifi className="w-3 h-3 mr-2 animate-pulse" />
          WS: CONNECTED
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button className="relative p-2 text-slate-400 hover:text-slate-100 transition-colors">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
          )}
        </button>
        <div className="w-[1px] h-4 bg-slate-800" />
        <button className="flex items-center space-x-3 text-sm font-medium text-slate-300 hover:text-white transition-colors">
          <span>Admin Operator</span>
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
        </button>
      </div>
    </header>
  );
}

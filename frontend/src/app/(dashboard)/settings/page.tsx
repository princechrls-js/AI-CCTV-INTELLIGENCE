'use client';
import { User, Shield, Info, Moon, Activity, Globe } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center">
          <Settings className="w-8 h-8 mr-4 text-cyan-500" />
          Settings & Profile
        </h1>
        <p className="text-slate-400 mt-1">Manage your operator preferences and platform configuration.</p>
      </header>

      <div className="max-w-4xl space-y-6">
        <section className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-slate-800 flex items-center bg-black/20">
            <User className="w-5 h-5 text-cyan-500 mr-3" />
            <h2 className="text-lg font-bold">Operator Profile</h2>
          </div>
          <div className="p-8 space-y-6">
             <div className="flex items-center space-x-6">
                <div className="w-20 h-20 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                   <User size={32} className="text-slate-500" />
                </div>
                <div>
                   <h3 className="text-xl font-bold text-slate-100">System Administrator</h3>
                   <p className="text-sm text-slate-500 mt-1">operator@secure-cctv.ai</p>
                   <span className="inline-flex mt-2 items-center px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 uppercase tracking-widest">
                      Full Access Authority
                   </span>
                </div>
             </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-slate-700 transition-colors">
            <div className="flex items-center justify-between mb-6">
               <div className="flex items-center text-slate-100 font-bold">
                  <Moon className="w-4 h-4 mr-3 text-cyan-500" />
                  Visual Theme
               </div>
               <span className="text-[10px] font-black text-cyan-500 uppercase tracking-widest">Dark Mode</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">The platform is optimized for low-light security operations centers by default.</p>
            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
               <div className="w-full h-full bg-cyan-500" />
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-slate-700 transition-colors">
            <div className="flex items-center justify-between mb-6">
               <div className="flex items-center text-slate-100 font-bold">
                  <Globe className="w-4 h-4 mr-3 text-cyan-500" />
                  API Endpoint
               </div>
               <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Active</span>
            </div>
            <p className="text-xs text-slate-500 font-mono leading-relaxed mb-4">http://localhost:8000/api</p>
            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
               <div className="w-full h-full bg-emerald-500" />
            </div>
          </div>
        </section>

        <div className="p-6 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-start">
           <Info className="w-5 h-5 text-amber-500 mr-4 flex-shrink-0 mt-0.5" />
           <p className="text-xs text-amber-500/80 leading-relaxed">
             Security Note: All configuration changes are logged in the system audit trail. Unauthorized modifications may trigger an infrastructure lockdown.
           </p>
        </div>
      </div>
    </div>
  );
}

import { Settings } from 'lucide-react';

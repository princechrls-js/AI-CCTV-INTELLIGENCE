'use client';
import { Alert } from '@/src/types/alert';
import { formatDate, cn } from '@/src/lib/utils';
import { X, Flame, Wind, MessageCircle, Shield, Clock, BarChart4 } from 'lucide-react';
import { SnapshotEvidence } from './snapshot-evidence-card';

export function AlertDetailsDrawer({ alert, onClose }: { alert: Alert | null, onClose: () => void }) {
  if (!alert) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-xl bg-slate-950 border-l border-slate-800 h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-black/20">
          <div className="flex items-center">
             <div className={cn(
               "w-10 h-10 rounded-xl flex items-center justify-center mr-4 border",
               alert.event_type === 'fire' ? "bg-red-500/10 border-red-500/20 text-red-500" : "bg-amber-500/10 border-amber-500/20 text-amber-500"
             )}>
               {alert.event_type === 'fire' ? <Flame size={20} /> : <Wind size={20} />}
             </div>
             <div>
                <h2 className="text-xl font-bold uppercase tracking-tight ">{alert.event_type} Incident</h2>
                <p className="text-xs text-slate-500 font-mono">ID: EVENT-AI-{alert.id}</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Snapshot Section */}
          <section className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-600 flex items-center">
              <Camera className="w-4 h-4 mr-2" />
              Visual Evidence Snapshot
            </h3>
            <SnapshotEvidence path={alert.snapshot_path} />
          </section>

          {/* Details Grid */}
          <section className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl">
              <div className="flex items-center text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-2">
                <BarChart4 size={12} className="mr-2" />
                Confidence
              </div>
              <div className="text-2xl font-black font-mono text-cyan-500">
                {Math.round(alert.confidence * 100)}%
              </div>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl">
              <div className="flex items-center text-slate-500 text-[10px] uppercase font-bold tracking-widest mb-2">
                <Clock size={12} className="mr-2" />
                Detected At
              </div>
              <div className="text-sm font-bold text-slate-200">
                {formatDate(alert.created_at)}
              </div>
            </div>
          </section>

          {/* Message Section */}
          <section className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Inference Message</h3>
            <p className="text-slate-100 text-sm leading-relaxed font-medium italic">"{alert.message}"</p>
          </section>

          {/* Notification Status */}
          <section className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center">
              <MessageCircle className="w-4 h-4 mr-2" />
              Twilio Dispatch Audit
            </h3>
            <div className="flex items-center justify-between">
               <div className="flex items-center">
                  <div className={cn(
                    "w-2 h-2 rounded-full mr-3",
                    alert.whatsapp_status === 'sent' ? "bg-emerald-500" : "bg-red-500"
                  )} />
                  <span className="text-sm font-bold text-slate-300">WhatsApp Notification</span>
               </div>
               <span className={cn(
                 "text-[10px] font-black px-2 py-0.5 rounded border uppercase",
                 alert.whatsapp_status === 'sent' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
               )}>
                 {alert.whatsapp_status === 'sent' ? 'Delivered' : 'Failed'}
               </span>
            </div>
            {alert.whatsapp_message_id && (
              <p className="mt-4 text-[10px] font-mono text-slate-600">SID: {alert.whatsapp_message_id}</p>
            )}
          </section>
        </div>

        <div className="p-6 border-t border-slate-800 bg-black/20 flex gap-4">
           <button className="flex-1 bg-white hover:bg-slate-200 text-black font-black py-4 rounded-lg text-sm transition-all">
             EXPORT PDF LOG
           </button>
           <button onClick={onClose} className="px-8 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg transition-all">
             CLOSE
           </button>
        </div>
      </div>
    </div>
  );
}

import { Camera } from 'lucide-react';

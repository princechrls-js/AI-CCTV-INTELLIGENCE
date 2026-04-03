'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, User, Loader2, ArrowRight } from 'lucide-react';
import { apiClient } from '@/src/lib/api-client';
import { toast } from 'sonner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await apiClient.post('/auth/login', { email, password });
      localStorage.setItem('token', response.data.access_token);
      toast.success('Access Granted', { description: 'Welcome back to AI CCTV Control Center.' });
      router.push('/dashboard');
    } catch (err: any) {
      toast.error('Access Denied', { description: err.response?.data?.detail || 'Invalid credentials' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-black to-black">
      <div className="w-full max-w-md space-y-8 glass p-8 rounded-2xl shadow-3xl border border-white/5 relative overflow-hidden group">
        <div className="absolute inset-x-0 h-[1px] bg-cyan-500/20 top-0 animate-scan pointer-events-none" />
        
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 bg-cyan-500/10 rounded-2xl flex items-center justify-center border border-cyan-500/20 mb-6 group-hover:scale-110 transition-transform duration-500 group-hover:rotate-3">
            <ShieldCheck className="w-10 h-10 text-cyan-500" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter text-white">AI CCTV</h1>
          <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-widest">Emergency Intelligence Center</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Identificaton</label>
            <div className="relative group/field">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within/field:text-cyan-500 transition-colors" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@security.ai"
                className="w-full bg-black/50 border border-slate-800 rounded-lg py-3 pl-10 pr-4 text-slate-100 placeholder:text-slate-700 outline-none focus:border-cyan-500/50 transition-all focus:ring-4 focus:ring-cyan-500/5"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Security Key</label>
            <div className="relative group/field">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within/field:text-cyan-500 transition-colors" />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-black/50 border border-slate-800 rounded-lg py-3 pl-10 pr-4 text-slate-100 placeholder:text-slate-700 outline-none focus:border-cyan-500/50 transition-all focus:ring-4 focus:ring-cyan-500/5"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-black py-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-[0_0_30px_rgba(6,182,212,0.2)] hover:shadow-[0_0_40px_rgba(6,182,212,0.4)] disabled:opacity-50 group/btn"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : (
              <>
                AUTHENTICATE
                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="text-center">
          <p className="text-[10px] text-slate-600 font-mono font-bold tracking-widest uppercase">
            Restricted Personnel Only • Bio-metric Encryption Active
          </p>
        </div>
      </div>
    </div>
  );
}

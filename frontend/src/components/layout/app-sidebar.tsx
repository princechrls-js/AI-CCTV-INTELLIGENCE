'use client';
import { LayoutDashboard, Camera, AlertTriangle, ShieldCheck, Activity, Settings, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/src/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Monitoring', href: '/monitoring', icon: Camera },
  { name: 'Alerts', href: '/alerts', icon: AlertTriangle },
  { name: 'System Health', href: '/health', icon: Activity },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 flex-shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <ShieldCheck className="w-8 h-8 text-cyan-500 mr-3" />
        <span className="font-bold text-lg tracking-tight">AI CCTV</span>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {navigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group",
              pathname === item.href 
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            )}
          >
            <item.icon className={cn(
              "mr-4 h-5 w-5 transition-colors",
              pathname === item.href ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-300"
            )} />
            {item.name}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button className="flex w-full items-center px-4 py-3 text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/5 rounded-lg transition-colors">
          <LogOut className="mr-4 h-5 w-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

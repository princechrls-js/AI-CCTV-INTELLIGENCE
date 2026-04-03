'use client';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAlerts } from '@/src/hooks/use-alerts';

export function AlertsTrendChart() {
  const { data: alerts } = useAlerts();

  // Simple mock aggregation for the chart
  const data = [
    { name: '00:00', alerts: 2 },
    { name: '04:00', alerts: 5 },
    { name: '08:00', alerts: 3 },
    { name: '12:00', alerts: 10 },
    { name: '16:00', alerts: 8 },
    { name: '20:00', alerts: 12 },
    { name: '23:59', alerts: 4 },
  ];

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
          <XAxis 
            dataKey="name" 
            stroke="#64748b" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            stroke="#64748b" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
            itemStyle={{ color: '#06b6d4', fontSize: '10px', fontWeight: 'bold' }}
            labelStyle={{ color: '#64748b', fontSize: '10px' }}
          />
          <Area 
            type="monotone" 
            dataKey="alerts" 
            stroke="#06b6d4" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorAlerts)" 
            animationDuration={2000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

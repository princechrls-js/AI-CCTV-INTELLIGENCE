import { create } from 'zustand';
import { Alert } from '@/src/types/alert';

interface LiveAlertState {
  recentAlerts: Alert[];
  addAlert: (alert: Alert) => void;
  unreadCount: number;
  clearUnread: () => void;
}

export const useLiveAlertStore = create<LiveAlertState>((set) => ({
  recentAlerts: [],
  unreadCount: 0,
  addAlert: (alert) => set((state) => ({
    recentAlerts: [alert, ...state.recentAlerts].slice(0, 50),
    unreadCount: state.unreadCount + 1
  })),
  clearUnread: () => set({ unreadCount: 0 })
}));

import { useLiveAlertStore } from '@/src/store/live-alert-store';
import { toast } from 'sonner';

let socket: WebSocket | null = null;

export function setupWebSocket() {
  if (typeof window === 'undefined') return;
  if (socket && socket.readyState === WebSocket.OPEN) return;

  const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws/alerts';
  socket = new WebSocket(wsUrl);

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      useLiveAlertStore.getState().addAlert(data);
      
      // Global Emergency Toast
      if (data.event_type === 'fire' || data.event_type === 'smoke') {
        toast.error(`EMERGENCY: ${data.message}`, {
          description: `Severity: ${data.severity.toUpperCase()} | Conf: ${Math.round(data.confidence * 100)}%`,
          duration: 10000,
        });
      } else {
        toast.info(`Alert: ${data.message}`);
      }
    } catch (e) {
      console.error('Failed to parse WS message:', e);
    }
  };

  socket.onclose = () => {
    console.log('WS Connection closed. Reconnecting in 5s...');
    setTimeout(setupWebSocket, 5000);
  };

  socket.onerror = (err) => {
    console.error('WS Error:', err);
    socket?.close();
  };

  return socket;
}

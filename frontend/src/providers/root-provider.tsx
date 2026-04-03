'use client';
import { useEffect } from 'react';
import { setupWebSocket } from '@/src/lib/websocket-client';
import { Toaster } from 'sonner';

export default function RootProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const socket = setupWebSocket();
    return () => socket?.close();
  }, []);

  return (
    <>
      {children}
      <Toaster richColors position="top-right" theme="dark" />
    </>
  );
}

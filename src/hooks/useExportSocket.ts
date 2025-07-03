
import { useEffect, useRef, useState } from 'react';

interface ExportStatusMessage {
  exportId: number;
  status: 'generating' | 'completed' | 'failed';
  timestamp: string;
  message?: string;
}

interface UseExportSocketOptions {
  exportId: number;
  wsUrl?: string;
  autoReconnect?: boolean;
  reconnectInterval?: number;
}

export const useExportSocket = ({
  exportId,
  wsUrl = 'wss://your-api.example.com/ws/exports',
  autoReconnect = true,
  reconnectInterval = 5000
}: UseExportSocketOptions) => {
  const [status, setStatus] = useState<'pending' | 'generating' | 'completed' | 'failed'>('pending');
  const [lastMessage, setLastMessage] = useState<ExportStatusMessage | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<Event | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let socket: WebSocket;

    const connect = () => {
      socket = new WebSocket(`${wsUrl}?exportId=${exportId}`);
      socketRef.current = socket;

      socket.onopen = () => {
        setConnected(true);
        setError(null);
        console.log(`📡 WebSocket connected for exportId=${exportId}`);
      };

      socket.onmessage = (event) => {
        try {
          const msg: ExportStatusMessage = JSON.parse(event.data);
          console.log('📨 WebSocket message received:', msg);

          if (msg.exportId === exportId) {
            setLastMessage(msg);
            setStatus(msg.status);
          }
        } catch (e) {
          console.error('❌ Error parsing WebSocket message:', e);
        }
      };

      socket.onerror = (err) => {
        console.error('🚨 WebSocket error:', err);
        setError(err);
      };

      socket.onclose = (event) => {
        setConnected(false);
        console.warn(`🔌 WebSocket closed (exportId=${exportId})`);

        if (autoReconnect) {
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('♻️ Reconnecting WebSocket...');
            connect();
          }, reconnectInterval);
        }
      };
    };

    connect();

    return () => {
      if (socketRef.current) socketRef.current.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    };
  }, [exportId, wsUrl, autoReconnect, reconnectInterval]);

  return { status, lastMessage, connected, error };
};

export type { ExportStatusMessage, UseExportSocketOptions };

import { useEffect, useRef, useCallback, useState } from 'react';
import { 
  WSMessage, 
  WSJoinMessage, 
  WSLeaveMessage, 
  WSCursorUpdateMessage, 
  WSContentUpdateMessage,
  WSSyncContentMessage,
  WSUserJoinMessage,
  WSUserLeaveMessage,
  WSUserCursorMessage,
  OnlineEditor,
  EditorCursor,
  CursorPosition,
  User
} from '@/types';
import { WS_URL } from '@/lib/api';

interface UseWebSocketOptions {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
  onSyncContent?: (message: WSSyncContentMessage) => void;
  onUserJoin?: (message: WSUserJoinMessage) => void;
  onUserLeave?: (message: WSUserLeaveMessage) => void;
  onUserCursor?: (message: WSUserCursorMessage) => void;
  onContentUpdate?: (message: WSContentUpdateMessage) => void;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const reconnectTimerRef = useRef<NodeJS.Timeout | null>(null);
  const messageQueueRef = useRef<WSMessage[]>([]);

  const {
    onConnect,
    onDisconnect,
    onError,
    onSyncContent,
    onUserJoin,
    onUserLeave,
    onUserCursor,
    onContentUpdate,
  } = options;

  const connect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      return;
    }

    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    try {
      console.log('Connecting to WebSocket:', WS_URL);
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        onConnect?.();

        while (messageQueueRef.current.length > 0) {
          const message = messageQueueRef.current.shift();
          if (message && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(message));
          }
        }
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
        onDisconnect?.();
        wsRef.current = null;

        reconnectTimerRef.current = setTimeout(() => {
          connect();
        }, 3000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        onError?.(error);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data) as WSMessage;
          console.log('Received message:', message.type);

          switch (message.type) {
            case 'sync_content':
              onSyncContent?.(message as WSSyncContentMessage);
              break;
            case 'user_join':
              onUserJoin?.(message as WSUserJoinMessage);
              break;
            case 'user_leave':
              onUserLeave?.(message as WSUserLeaveMessage);
              break;
            case 'user_cursor':
              onUserCursor?.(message as WSUserCursorMessage);
              break;
            case 'content_update':
              onContentUpdate?.(message as WSContentUpdateMessage);
              break;
            case 'error':
              console.error('WebSocket error message:', (message as any).message);
              break;
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
    }
  }, [onConnect, onDisconnect, onError, onSyncContent, onUserJoin, onUserLeave, onUserCursor, onContentUpdate]);

  const disconnect = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  const sendMessage = useCallback((message: WSMessage) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      messageQueueRef.current.push(message);
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.CONNECTING) {
        connect();
      }
    }
  }, [connect]);

  const joinDocument = useCallback((documentId: string, user: User) => {
    const message: WSJoinMessage = {
      type: 'join',
      timestamp: Date.now(),
      documentId,
      userId: user.id,
      userName: user.name,
      userColor: user.color,
    };
    sendMessage(message);
  }, [sendMessage]);

  const leaveDocument = useCallback((documentId: string, userId: string) => {
    const message: WSLeaveMessage = {
      type: 'leave',
      timestamp: Date.now(),
      documentId,
      userId,
    };
    sendMessage(message);
  }, [sendMessage]);

  const updateCursor = useCallback((documentId: string, userId: string, position: CursorPosition) => {
    const message: WSCursorUpdateMessage = {
      type: 'cursor_update',
      timestamp: Date.now(),
      documentId,
      userId,
      position,
    };
    sendMessage(message);
  }, [sendMessage]);

  const updateContent = useCallback((documentId: string, userId: string, content: string, version: number) => {
    const message: WSContentUpdateMessage = {
      type: 'content_update',
      timestamp: Date.now(),
      documentId,
      userId,
      content,
      version,
    };
    sendMessage(message);
  }, [sendMessage]);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    isConnected,
    connect,
    disconnect,
    joinDocument,
    leaveDocument,
    updateCursor,
    updateContent,
    sendMessage,
  };
}

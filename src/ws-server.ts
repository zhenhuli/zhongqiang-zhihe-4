import { WebSocket, WebSocketServer } from 'ws';
import { createServer, IncomingMessage } from 'http';
import { parse } from 'url';
import { 
  getDocument, 
  updateDocument, 
  getDocumentVersion, 
  joinDocument, 
  leaveDocument, 
  getOnlineEditors,
  updateCursor,
  getDocumentCursors
} from '@/lib/memoryStore';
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
  WSErrorMessage
} from '@/types';

interface ConnectedClient {
  ws: WebSocket;
  userId?: string;
  userName?: string;
  userColor?: string;
  documentId?: string;
}

const clients = new Set<ConnectedClient>();

function createMessage<T extends WSMessage>(type: T['type'], data: Omit<T, 'type' | 'timestamp'>): T {
  return {
    type,
    timestamp: Date.now(),
    ...data,
  } as T;
}

function sendToClient(client: ConnectedClient, message: WSMessage) {
  if (client.ws.readyState === WebSocket.OPEN) {
    client.ws.send(JSON.stringify(message));
  }
}

function broadcastToDocument(documentId: string, message: WSMessage, excludeClient?: ConnectedClient) {
  for (const client of clients) {
    if (client.documentId === documentId && client !== excludeClient) {
      sendToClient(client, message);
    }
  }
}

function handleJoin(client: ConnectedClient, message: WSJoinMessage) {
  const { documentId, userId, userName, userColor } = message;

  if (client.documentId) {
    leaveDocument(client.userId!, client.documentId);
    const leaveMsg = createMessage<WSUserLeaveMessage>('user_leave', {
      userId: client.userId!,
      documentId: client.documentId,
    });
    broadcastToDocument(client.documentId, leaveMsg);
  }

  client.userId = userId;
  client.userName = userName;
  client.userColor = userColor;
  client.documentId = documentId;

  const editor = joinDocument(userId, documentId, userName, userColor);
  
  const doc = getDocument(documentId);
  const version = getDocumentVersion(documentId);
  const onlineEditors = getOnlineEditors(documentId);
  const cursors = getDocumentCursors(documentId);

  const syncMsg = createMessage<WSSyncContentMessage>('sync_content', {
    documentId,
    content: doc?.content || '',
    version,
    editors: onlineEditors,
    cursors,
  });
  sendToClient(client, syncMsg);

  const userJoinMsg = createMessage<WSUserJoinMessage>('user_join', {
    editor,
  });
  broadcastToDocument(documentId, userJoinMsg, client);
}

function handleLeave(client: ConnectedClient, message: WSLeaveMessage) {
  const { documentId, userId } = message;

  leaveDocument(userId, documentId);

  client.documentId = undefined;

  const leaveMsg = createMessage<WSUserLeaveMessage>('user_leave', {
    userId,
    documentId,
  });
  broadcastToDocument(documentId, leaveMsg);
}

function handleCursorUpdate(client: ConnectedClient, message: WSCursorUpdateMessage) {
  const { documentId, userId, position } = message;

  if (!client.userName || !client.userColor) return;

  updateCursor(userId, documentId, client.userName, client.userColor, position);

  const cursorMsg = createMessage<WSUserCursorMessage>('user_cursor', {
    userId,
    documentId,
    userName: client.userName,
    userColor: client.userColor,
    position,
  });
  broadcastToDocument(documentId, cursorMsg, client);
}

function handleContentUpdate(client: ConnectedClient, message: WSContentUpdateMessage) {
  const { documentId, userId, content, version } = message;

  const currentVersion = getDocumentVersion(documentId);
  
  if (version !== currentVersion) {
    const doc = getDocument(documentId);
    const syncMsg = createMessage<WSSyncContentMessage>('sync_content', {
      documentId,
      content: doc?.content || '',
      version: currentVersion,
      editors: getOnlineEditors(documentId),
      cursors: getDocumentCursors(documentId),
    });
    sendToClient(client, syncMsg);
    return;
  }

  updateDocument(documentId, content);
  const newVersion = getDocumentVersion(documentId);

  const updateMsg = createMessage<WSContentUpdateMessage>('content_update', {
    documentId,
    userId,
    content,
    version: newVersion,
  });
  broadcastToDocument(documentId, updateMsg, client);
}

function handleMessage(client: ConnectedClient, data: string) {
  try {
    const message = JSON.parse(data) as WSMessage;

    switch (message.type) {
      case 'join':
        handleJoin(client, message as WSJoinMessage);
        break;
      case 'leave':
        handleLeave(client, message as WSLeaveMessage);
        break;
      case 'cursor_update':
        handleCursorUpdate(client, message as WSCursorUpdateMessage);
        break;
      case 'content_update':
        handleContentUpdate(client, message as WSContentUpdateMessage);
        break;
      default:
        console.warn('Unknown message type:', message.type);
    }
  } catch (error) {
    console.error('Failed to handle message:', error);
    const errorMsg = createMessage<WSErrorMessage>('error', {
      message: 'Invalid message format',
    });
    sendToClient(client, errorMsg);
  }
}

function handleDisconnect(client: ConnectedClient) {
  clients.delete(client);

  if (client.userId && client.documentId) {
    leaveDocument(client.userId, client.documentId);

    const leaveMsg = createMessage<WSUserLeaveMessage>('user_leave', {
      userId: client.userId,
      documentId: client.documentId,
    });
    broadcastToDocument(client.documentId, leaveMsg);
  }
}

export function startWebSocketServer(port: number): WebSocketServer {
  const server = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('WebSocket Server Running\n');
  });

  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    console.log('New WebSocket connection');
    
    const client: ConnectedClient = { ws };
    clients.add(client);

    ws.on('message', (data: Buffer) => {
      handleMessage(client, data.toString());
    });

    ws.on('close', () => {
      console.log('WebSocket connection closed');
      handleDisconnect(client);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      handleDisconnect(client);
    });
  });

  server.listen(port, () => {
    console.log(`WebSocket server is running on port ${port}`);
  });

  return wss;
}

if (require.main === module) {
  startWebSocketServer(3003);
}

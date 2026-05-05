import { createServer } from 'http';
import { Server } from 'socket.io';
import { sessionStore } from './src/lib/sessionStore.ts';
import { CodeChange, CursorChange, PermissionChange, UserRole } from './src/types/index.ts';
import { v4 as uuidv4 } from 'uuid';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003', 'http://localhost:3004', 'http://localhost:3005'],
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);

  socket.on('create-session', (data: { sessionId: string; userId: string; username: string }) => {
    const { sessionId, userId, username } = data;
    
    const existingSession = sessionStore.getSession(sessionId);
    if (existingSession) {
      const existingOwner = existingSession.users.get(existingSession.ownerId);
      
      if (existingOwner && existingOwner.username === username) {
        socket.join(sessionId);
        
        let currentUser = existingSession.users.get(userId);
        if (!currentUser) {
          for (const [id, user] of existingSession.users) {
            if (user.username === username) {
              currentUser = user;
              break;
            }
          }
        }
        
        socket.emit('session-created', {
          sessionId: existingSession.id,
          code: existingSession.code,
          language: existingSession.language,
          users: Array.from(existingSession.users.values()),
          history: existingSession.history
        });
        return;
      }
      
      socket.emit('error', { message: '会话已存在' });
      return;
    }

    const session = sessionStore.createSession(sessionId, userId, username);
    socket.join(sessionId);
    
    socket.emit('session-created', {
      sessionId: session.id,
      code: session.code,
      language: session.language,
      users: Array.from(session.users.values()),
      history: session.history
    });
  });

  socket.on('join-session', (data: { sessionId: string; userId: string; username: string }) => {
    const { sessionId, userId, username } = data;
    
    const session = sessionStore.getSession(sessionId);
    if (!session) {
      const user = sessionStore.joinSession(sessionId, userId, username);
      if (user) {
        socket.join(sessionId);
        
        socket.emit('session-joined', {
          sessionId,
          code: '// 欢迎使用代码协作编辑器\nconsole.log("Hello, World!");',
          language: 'javascript',
          users: Array.from(sessionStore.getSession(sessionId)?.users.values() || []),
          history: sessionStore.getSession(sessionId)?.history || [],
          currentUser: user
        });

        socket.to(sessionId).emit('user-joined', { user });
      } else {
        socket.emit('error', { message: '无法加入会话' });
      }
      return;
    }

    const user = sessionStore.joinSession(sessionId, userId, username);
    if (user) {
      socket.join(sessionId);
      
      socket.emit('session-joined', {
        sessionId,
        code: session.code,
        language: session.language,
        users: Array.from(session.users.values()),
        history: session.history,
        currentUser: user
      });

      socket.to(sessionId).emit('user-joined', { user });
    } else {
      socket.emit('error', { message: '无法加入会话' });
    }
  });

  socket.on('code-change', (data: CodeChange) => {
    const { sessionId, userId, code } = data;
    
    const success = sessionStore.updateCode(sessionId, code, userId);
    if (success) {
      socket.to(sessionId).emit('code-changed', {
        userId,
        code,
        timestamp: Date.now()
      });
    }
  });

  socket.on('cursor-change', (data: CursorChange) => {
    const { sessionId, userId, position } = data;
    
    const success = sessionStore.updateCursor(sessionId, userId, position);
    if (success) {
      socket.to(sessionId).emit('cursor-changed', {
        userId,
        position
      });
    }
  });

  socket.on('permission-change', (data: PermissionChange) => {
    const { sessionId, targetUserId, newRole, requesterId } = data;
    
    const success = sessionStore.updatePermission(sessionId, targetUserId, newRole, requesterId);
    if (success) {
      const session = sessionStore.getSession(sessionId);
      if (session) {
        io.to(sessionId).emit('permission-changed', {
          targetUserId,
          newRole,
          users: Array.from(session.users.values())
        });
      }
    }
  });

  socket.on('language-change', (data: { sessionId: string; userId: string; language: string }) => {
    const { sessionId, userId, language } = data;
    
    const success = sessionStore.changeLanguage(sessionId, language, userId);
    if (success) {
      socket.to(sessionId).emit('language-changed', { language });
      socket.emit('language-changed', { language });
    }
  });

  socket.on('get-history', (data: { sessionId: string }) => {
    const { sessionId } = data;
    const history = sessionStore.getHistory(sessionId);
    socket.emit('history', { history });
  });

  socket.on('restore-version', (data: { sessionId: string; historyId: string; userId: string }) => {
    const { sessionId, historyId, userId } = data;
    
    const success = sessionStore.restoreVersion(sessionId, historyId, userId);
    if (success) {
      const session = sessionStore.getSession(sessionId);
      if (session) {
        io.to(sessionId).emit('code-changed', {
          userId,
          code: session.code,
          timestamp: Date.now()
        });
        socket.emit('version-restored', { success: true });
      }
    }
  });

  socket.on('leave-session', (data: { sessionId: string; userId: string }) => {
    const { sessionId, userId } = data;
    
    const session = sessionStore.getSession(sessionId);
    if (session) {
      const user = session.users.get(userId);
      if (user) {
        sessionStore.leaveSession(sessionId, userId);
        socket.leave(sessionId);
        socket.to(sessionId).emit('user-left', { userId, username: user.username });
      }
    }
  });

  socket.on('disconnect', () => {
    console.log('用户断开连接:', socket.id);
  });
});

const PORT = process.env.WS_PORT || 3005;
httpServer.listen(PORT, () => {
  console.log(`WebSocket服务器运行在端口 ${PORT}`);
});

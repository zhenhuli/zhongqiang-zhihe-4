import { Session, User, UserRole, HistoryEntry } from '@/types';

class SessionStore {
  private sessions: Map<string, Session> = new Map();
  private userColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
  ];
  private colorIndex = 0;

  constructor() {
    this.sessions = new Map();
  }

  private getNextColor(): string {
    const color = this.userColors[this.colorIndex % this.userColors.length];
    this.colorIndex++;
    return color;
  }

  createSession(sessionId: string, ownerId: string, ownerUsername: string): Session {
    const owner: User = {
      id: ownerId,
      username: ownerUsername,
      role: 'owner',
      color: this.getNextColor()
    };

    const users = new Map<string, User>();
    users.set(ownerId, owner);

    const session: Session = {
      id: sessionId,
      code: '// 欢迎使用代码协作编辑器\nconsole.log("Hello, World!");',
      language: 'javascript',
      ownerId,
      users,
      history: [],
      createdAt: new Date()
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  getSession(sessionId: string): Session | undefined {
    return this.sessions.get(sessionId);
  }

  joinSession(sessionId: string, userId: string, username: string): User | null {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    const existingUserById = session.users.get(userId);
    if (existingUserById) return existingUserById;

    for (const [id, user] of session.users) {
      if (user.username === username) {
        return user;
      }
    }

    const user: User = {
      id: userId,
      username,
      role: 'editor',
      color: this.getNextColor()
    };

    session.users.set(userId, user);
    return user;
  }

  leaveSession(sessionId: string, userId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    session.users.delete(userId);

    if (session.users.size === 0) {
      setTimeout(() => {
        if (this.sessions.get(sessionId)?.users.size === 0) {
          this.sessions.delete(sessionId);
        }
      }, 60000);
    }

    return true;
  }

  updateCode(sessionId: string, code: string, userId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    const user = session.users.get(userId);
    if (!user || user.role === 'viewer') return false;

    session.code = code;

    const historyEntry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      code,
      timestamp: new Date(),
      userId,
      username: user.username
    };

    session.history.push(historyEntry);
    if (session.history.length > 50) {
      session.history = session.history.slice(-50);
    }

    return true;
  }

  updateCursor(sessionId: string, userId: string, position: { lineNumber: number; column: number }): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    const user = session.users.get(userId);
    if (!user) return false;

    user.cursorPosition = position;
    return true;
  }

  updatePermission(sessionId: string, targetUserId: string, newRole: UserRole, requesterId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    const requester = session.users.get(requesterId);
    if (!requester || requester.role !== 'owner') return false;

    const targetUser = session.users.get(targetUserId);
    if (!targetUser || targetUser.role === 'owner') return false;

    targetUser.role = newRole;
    return true;
  }

  getHistory(sessionId: string): HistoryEntry[] {
    const session = this.sessions.get(sessionId);
    if (!session) return [];
    return [...session.history];
  }

  restoreVersion(sessionId: string, historyId: string, requesterId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    const requester = session.users.get(requesterId);
    if (!requester || requester.role === 'viewer') return false;

    const historyEntry = session.history.find(h => h.id === historyId);
    if (!historyEntry) return false;

    session.code = historyEntry.code;
    return true;
  }

  changeLanguage(sessionId: string, language: string, userId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    const user = session.users.get(userId);
    if (!user || user.role === 'viewer') return false;

    session.language = language;
    return true;
  }
}

export const sessionStore = new SessionStore();

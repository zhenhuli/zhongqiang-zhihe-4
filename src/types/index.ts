export type UserRole = 'owner' | 'editor' | 'viewer';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  color: string;
  cursorPosition?: {
    lineNumber: number;
    column: number;
  };
}

export interface Session {
  id: string;
  code: string;
  language: string;
  ownerId: string;
  users: Map<string, User>;
  history: HistoryEntry[];
  createdAt: Date;
}

export interface HistoryEntry {
  id: string;
  code: string;
  timestamp: Date;
  userId: string;
  username: string;
}

export interface CodeChange {
  sessionId: string;
  userId: string;
  code: string;
  timestamp: number;
}

export interface CursorChange {
  sessionId: string;
  userId: string;
  position: {
    lineNumber: number;
    column: number;
  };
}

export interface PermissionChange {
  sessionId: string;
  targetUserId: string;
  newRole: UserRole;
  requesterId: string;
}

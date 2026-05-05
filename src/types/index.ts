export interface User {
  id: string;
  name: string;
  color: string;
}

export interface RegisteredUser extends User {
  email: string;
  passwordHash: string;
  createdAt: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  name: string;
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
  name: string;
  color: string;
}

export interface DirectoryNode {
  id: string;
  name: string;
  type: 'directory' | 'document';
  parentId: string | null;
  children?: DirectoryNode[];
}

export interface Document {
  id: string;
  name: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VersionSnapshot {
  id: string;
  documentId: string;
  content: string;
  name: string;
  createdAt: Date;
  createdBy: User;
}

export interface OnlineEditor {
  userId: string;
  documentId: string;
  userName: string;
  userColor: string;
  joinedAt: Date;
}

export interface CursorPosition {
  index: number;
  length: number;
}

export interface EditorCursor {
  userId: string;
  documentId: string;
  userName: string;
  userColor: string;
  position: CursorPosition;
}

export type WSMessageType = 
  | 'join'
  | 'leave'
  | 'cursor_update'
  | 'content_update'
  | 'sync_content'
  | 'user_join'
  | 'user_leave'
  | 'user_cursor'
  | 'error';

export interface WSBaseMessage {
  type: WSMessageType;
  timestamp: number;
}

export interface WSJoinMessage extends WSBaseMessage {
  type: 'join';
  documentId: string;
  userId: string;
  userName: string;
  userColor: string;
}

export interface WSLeaveMessage extends WSBaseMessage {
  type: 'leave';
  documentId: string;
  userId: string;
}

export interface WSCursorUpdateMessage extends WSBaseMessage {
  type: 'cursor_update';
  documentId: string;
  userId: string;
  position: CursorPosition;
}

export interface WSContentUpdateMessage extends WSBaseMessage {
  type: 'content_update';
  documentId: string;
  userId: string;
  content: string;
  version: number;
}

export interface WSSyncContentMessage extends WSBaseMessage {
  type: 'sync_content';
  documentId: string;
  content: string;
  version: number;
  editors: OnlineEditor[];
  cursors: EditorCursor[];
}

export interface WSUserJoinMessage extends WSBaseMessage {
  type: 'user_join';
  editor: OnlineEditor;
}

export interface WSUserLeaveMessage extends WSBaseMessage {
  type: 'user_leave';
  userId: string;
  documentId: string;
}

export interface WSUserCursorMessage extends WSBaseMessage {
  type: 'user_cursor';
  userId: string;
  documentId: string;
  userName: string;
  userColor: string;
  position: CursorPosition;
}

export interface WSErrorMessage extends WSBaseMessage {
  type: 'error';
  message: string;
}

export type WSMessage =
  | WSJoinMessage
  | WSLeaveMessage
  | WSCursorUpdateMessage
  | WSContentUpdateMessage
  | WSSyncContentMessage
  | WSUserJoinMessage
  | WSUserLeaveMessage
  | WSUserCursorMessage
  | WSErrorMessage;

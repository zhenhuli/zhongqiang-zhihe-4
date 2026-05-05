export interface User {
  id: string;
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

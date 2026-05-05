export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  parentId: string | null;
  path: string;
  size: number;
  createdAt: number;
  updatedAt: number;
}

export interface User {
  id: string;
  name: string;
  storageLimit: number;
  usedStorage: number;
}

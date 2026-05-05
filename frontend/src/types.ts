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

export interface DirectoryContent {
  directory: FileNode;
  children: FileNode[];
  path: FileNode[];
}

export interface StorageInfo {
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
}

import { v4 as uuidv4 } from 'uuid';
import { FileNode, User } from './types';

class FileStore {
  private nodes: Map<string, FileNode> = new Map();
  private users: Map<string, User> = new Map();
  private tempDir: string = './temp_files';

  constructor() {
    this.initializeDefaultUser();
    this.initializeRootFolder();
  }

  private initializeDefaultUser() {
    const defaultUser: User = {
      id: 'default_user',
      name: 'Default User',
      storageLimit: 100 * 1024 * 1024, // 100MB
      usedStorage: 0
    };
    this.users.set(defaultUser.id, defaultUser);
  }

  private initializeRootFolder() {
    const rootFolder: FileNode = {
      id: 'root',
      name: '根目录',
      type: 'folder',
      parentId: null,
      path: '/',
      size: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    this.nodes.set(rootFolder.id, rootFolder);
  }

  getUser(userId: string): User | undefined {
    return this.users.get(userId);
  }

  getNode(id: string): FileNode | undefined {
    return this.nodes.get(id);
  }

  getChildren(parentId: string | null): FileNode[] {
    const children: FileNode[] = [];
    this.nodes.forEach(node => {
      if (node.parentId === parentId) {
        children.push(node);
      }
    });
    return children.sort((a, b) => {
      if (a.type === b.type) {
        return a.name.localeCompare(b.name);
      }
      return a.type === 'folder' ? -1 : 1;
    });
  }

  createFolder(name: string, parentId: string | null): FileNode {
    const parent = parentId ? this.nodes.get(parentId) : undefined;
    
    if (parentId && !parent) {
      throw new Error('Parent folder not found');
    }

    if (parent && parent.type !== 'folder') {
      throw new Error('Parent is not a folder');
    }

    const path = parent ? `${parent.path}${parent.path === '/' ? '' : '/'}${name}` : `/${name}`;

    const folder: FileNode = {
      id: uuidv4(),
      name,
      type: 'folder',
      parentId,
      path,
      size: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    this.nodes.set(folder.id, folder);
    return folder;
  }

  createFile(name: string, size: number, parentId: string | null): FileNode {
    const parent = parentId ? this.nodes.get(parentId) : undefined;
    
    if (parentId && !parent) {
      throw new Error('Parent folder not found');
    }

    if (parent && parent.type !== 'folder') {
      throw new Error('Parent is not a folder');
    }

    const path = parent ? `${parent.path}${parent.path === '/' ? '' : '/'}${name}` : `/${name}`;

    const file: FileNode = {
      id: uuidv4(),
      name,
      type: 'file',
      parentId,
      path,
      size,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    this.nodes.set(file.id, file);
    return file;
  }

  renameNode(id: string, newName: string): FileNode {
    const node = this.nodes.get(id);
    if (!node) {
      throw new Error('Node not found');
    }

    if (node.id === 'root') {
      throw new Error('Cannot rename root folder');
    }

    node.name = newName;
    node.updatedAt = Date.now();
    this.updateDescendantPaths(node);

    return node;
  }

  private updateDescendantPaths(parent: FileNode) {
    const updateChildPath = (node: FileNode) => {
      if (node.type === 'folder') {
        const children = this.getChildren(node.id);
        children.forEach(child => {
          child.path = `${node.path}${node.path === '/' ? '' : '/'}${child.name}`;
          child.updatedAt = Date.now();
          updateChildPath(child);
        });
      }
    };
    updateChildPath(parent);
  }

  moveNode(id: string, newParentId: string | null): FileNode {
    const node = this.nodes.get(id);
    if (!node) {
      throw new Error('Node not found');
    }

    if (node.id === 'root') {
      throw new Error('Cannot move root folder');
    }

    if (newParentId === node.id) {
      throw new Error('Cannot move node to itself');
    }

    if (newParentId) {
      const newParent = this.nodes.get(newParentId);
      if (!newParent) {
        throw new Error('Target folder not found');
      }
      if (newParent.type !== 'folder') {
        throw new Error('Target is not a folder');
      }
      
      if (this.isDescendant(node.id, newParentId)) {
        throw new Error('Cannot move folder into its own descendant');
      }
    }

    node.parentId = newParentId;
    const newParent = newParentId ? this.nodes.get(newParentId) : undefined;
    node.path = newParent 
      ? `${newParent.path}${newParent.path === '/' ? '' : '/'}${node.name}` 
      : `/${node.name}`;
    node.updatedAt = Date.now();

    this.updateDescendantPaths(node);

    return node;
  }

  private isDescendant(ancestorId: string, nodeId: string): boolean {
    const node = this.nodes.get(nodeId);
    if (!node || !node.parentId) {
      return false;
    }

    if (node.parentId === ancestorId) {
      return true;
    }

    return this.isDescendant(ancestorId, node.parentId);
  }

  deleteNode(id: string): void {
    const node = this.nodes.get(id);
    if (!node) {
      throw new Error('Node not found');
    }

    if (node.id === 'root') {
      throw new Error('Cannot delete root folder');
    }

    const deleteDescendants = (nodeId: string) => {
      const children = this.getChildren(nodeId);
      children.forEach(child => {
        if (child.type === 'folder') {
          deleteDescendants(child.id);
        }
        this.nodes.delete(child.id);
      });
    };

    if (node.type === 'folder') {
      deleteDescendants(node.id);
    }

    this.nodes.delete(id);
  }

  search(keyword: string): FileNode[] {
    const results: FileNode[] = [];
    const lowerKeyword = keyword.toLowerCase();

    this.nodes.forEach(node => {
      if (node.id !== 'root' && node.name.toLowerCase().includes(lowerKeyword)) {
        results.push(node);
      }
    });

    return results.sort((a, b) => {
      if (a.type === b.type) {
        return a.name.localeCompare(b.name);
      }
      return a.type === 'folder' ? -1 : 1;
    });
  }

  getPathFromRoot(id: string): FileNode[] {
    const path: FileNode[] = [];
    let currentId: string | null = id;

    while (currentId) {
      const node = this.nodes.get(currentId);
      if (node) {
        path.unshift(node);
        currentId = node.parentId;
      } else {
        break;
      }
    }

    return path;
  }
}

export const fileStore = new FileStore();

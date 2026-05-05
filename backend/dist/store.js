"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileStore = void 0;
const uuid_1 = require("uuid");
class FileStore {
    constructor() {
        this.nodes = new Map();
        this.users = new Map();
        this.tempDir = './temp_files';
        this.initializeDefaultUser();
        this.initializeRootFolder();
    }
    initializeDefaultUser() {
        const defaultUser = {
            id: 'default_user',
            name: 'Default User',
            storageLimit: 100 * 1024 * 1024, // 100MB
            usedStorage: 0
        };
        this.users.set(defaultUser.id, defaultUser);
    }
    initializeRootFolder() {
        const rootFolder = {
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
    getUser(userId) {
        return this.users.get(userId);
    }
    getNode(id) {
        return this.nodes.get(id);
    }
    getChildren(parentId) {
        const children = [];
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
    createFolder(name, parentId) {
        const parent = parentId ? this.nodes.get(parentId) : undefined;
        if (parentId && !parent) {
            throw new Error('Parent folder not found');
        }
        if (parent && parent.type !== 'folder') {
            throw new Error('Parent is not a folder');
        }
        const path = parent ? `${parent.path}${parent.path === '/' ? '' : '/'}${name}` : `/${name}`;
        const folder = {
            id: (0, uuid_1.v4)(),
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
    createFile(name, size, parentId) {
        const parent = parentId ? this.nodes.get(parentId) : undefined;
        if (parentId && !parent) {
            throw new Error('Parent folder not found');
        }
        if (parent && parent.type !== 'folder') {
            throw new Error('Parent is not a folder');
        }
        const path = parent ? `${parent.path}${parent.path === '/' ? '' : '/'}${name}` : `/${name}`;
        const file = {
            id: (0, uuid_1.v4)(),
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
    renameNode(id, newName) {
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
    updateDescendantPaths(parent) {
        const updateChildPath = (node) => {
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
    moveNode(id, newParentId) {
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
    isDescendant(ancestorId, nodeId) {
        const node = this.nodes.get(nodeId);
        if (!node || !node.parentId) {
            return false;
        }
        if (node.parentId === ancestorId) {
            return true;
        }
        return this.isDescendant(ancestorId, node.parentId);
    }
    deleteNode(id) {
        const node = this.nodes.get(id);
        if (!node) {
            throw new Error('Node not found');
        }
        if (node.id === 'root') {
            throw new Error('Cannot delete root folder');
        }
        const deleteDescendants = (nodeId) => {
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
    search(keyword) {
        const results = [];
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
    getPathFromRoot(id) {
        const path = [];
        let currentId = id;
        while (currentId) {
            const node = this.nodes.get(currentId);
            if (node) {
                path.unshift(node);
                currentId = node.parentId;
            }
            else {
                break;
            }
        }
        return path;
    }
}
exports.fileStore = new FileStore();

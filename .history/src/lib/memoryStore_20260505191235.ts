import { DirectoryNode, Document, VersionSnapshot, OnlineEditor, User } from '@/types';
import { v4 as uuidv4 } from 'uuid';

let directoryTree: DirectoryNode[] = [
  {
    id: 'root',
    name: '根目录',
    type: 'directory',
    parentId: null,
    children: [
      {
        id: 'dir-1',
        name: '项目文档',
        type: 'directory',
        parentId: 'root',
        children: [
          {
            id: 'doc-1',
            name: '需求文档',
            type: 'document',
            parentId: 'dir-1',
          },
        ],
      },
      {
        id: 'doc-2',
        name: '欢迎文档',
        type: 'document',
        parentId: 'root',
      },
    ],
  },
];

let documents: Map<string, Document> = new Map([
  [
    'doc-1',
    {
      id: 'doc-1',
      name: '需求文档',
      content: '<h1>项目需求文档</h1><p>这是一个示例需求文档的内容。</p>',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
  [
    'doc-2',
    {
      id: 'doc-2',
      name: '欢迎文档',
      content: '<h1>欢迎使用团队文档协作系统</h1><p>这是一个功能强大的在线文档协作平台。</p>',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ],
]);

let versionSnapshots: Map<string, VersionSnapshot[]> = new Map([
  ['doc-1', []],
  ['doc-2', []],
]);

let onlineEditors: OnlineEditor[] = [];

const userColors = [
  '#FF5733', '#33FF57', '#3357FF', '#FF33F5', '#FFD700',
  '#33FFF5', '#FF5733', '#5733FF', '#33FF99', '#FF3333',
];

let userColorIndex = 0;

export function getNextUserColor(): string {
  const color = userColors[userColorIndex % userColors.length];
  userColorIndex++;
  return color;
}

export function getDirectoryTree(): DirectoryNode[] {
  return directoryTree;
}

export function findNodeById(nodes: DirectoryNode[], id: string): DirectoryNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

export function findParentNode(nodes: DirectoryNode[], parentId: string | null): DirectoryNode | null {
  if (parentId === null) return null;
  return findNodeById(nodes, parentId);
}

export function createDirectory(name: string, parentId: string | null): DirectoryNode {
  const newDir: DirectoryNode = {
    id: uuidv4(),
    name,
    type: 'directory',
    parentId,
    children: [],
  };

  if (parentId === null) {
    directoryTree.push(newDir);
  } else {
    const parent = findNodeById(directoryTree, parentId);
    if (parent && parent.type === 'directory') {
      if (!parent.children) parent.children = [];
      parent.children.push(newDir);
    }
  }

  return newDir;
}

export function createDocument(name: string, parentId: string | null): Document {
  const docId = uuidv4();
  const newDoc: Document = {
    id: docId,
    name,
    content: '',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  documents.set(docId, newDoc);
  versionSnapshots.set(docId, []);

  const docNode: DirectoryNode = {
    id: docId,
    name,
    type: 'document',
    parentId,
  };

  if (parentId === null) {
    directoryTree.push(docNode);
  } else {
    const parent = findNodeById(directoryTree, parentId);
    if (parent && parent.type === 'directory') {
      if (!parent.children) parent.children = [];
      parent.children.push(docNode);
    }
  }

  return newDoc;
}

export function renameNode(nodeId: string, newName: string): boolean {
  const node = findNodeById(directoryTree, nodeId);
  if (!node) return false;

  node.name = newName;

  if (node.type === 'document') {
    const doc = documents.get(nodeId);
    if (doc) {
      doc.name = newName;
    }
  }

  return true;
}

export function deleteNode(nodeId: string): boolean {
  function deleteFromArray(nodes: DirectoryNode[], id: string): boolean {
    const index = nodes.findIndex((n) => n.id === id);
    if (index !== -1) {
      const node = nodes[index];
      if (node.type === 'document') {
        documents.delete(node.id);
        versionSnapshots.delete(node.id);
        onlineEditors = onlineEditors.filter((e) => e.documentId !== node.id);
      }
      if (node.children) {
        for (const child of node.children) {
          deleteNode(child.id);
        }
      }
      nodes.splice(index, 1);
      return true;
    }
    for (const node of nodes) {
      if (node.children && deleteFromArray(node.children, id)) {
        return true;
      }
    }
    return false;
  }

  return deleteFromArray(directoryTree, nodeId);
}

export function getDocument(docId: string): Document | undefined {
  return documents.get(docId);
}

export function updateDocument(docId: string, content: string): Document | null {
  const doc = documents.get(docId);
  if (!doc) return null;

  doc.content = content;
  doc.updatedAt = new Date();
  return doc;
}

export function createVersionSnapshot(
  docId: string,
  name: string,
  user: User
): VersionSnapshot | null {
  const doc = documents.get(docId);
  if (!doc) return null;

  const snapshot: VersionSnapshot = {
    id: uuidv4(),
    documentId: docId,
    content: doc.content,
    name,
    createdAt: new Date(),
    createdBy: user,
  };

  if (!versionSnapshots.has(docId)) {
    versionSnapshots.set(docId, []);
  }
  versionSnapshots.get(docId)!.push(snapshot);

  return snapshot;
}

export function getVersionSnapshots(docId: string): VersionSnapshot[] {
  return versionSnapshots.get(docId) || [];
}

export function restoreVersion(docId: string, versionId: string): Document | null {
  const snapshots = versionSnapshots.get(docId);
  if (!snapshots) return null;

  const snapshot = snapshots.find((s) => s.id === versionId);
  if (!snapshot) return null;

  const doc = documents.get(docId);
  if (!doc) return null;

  doc.content = snapshot.content;
  doc.updatedAt = new Date();
  return doc;
}

export function joinDocument(userId: string, documentId: string, userName: string, userColor: string): OnlineEditor {
  const existing = onlineEditors.find(
    (e) => e.userId === userId && e.documentId === documentId
  );

  if (existing) {
    return existing;
  }

  const editor: OnlineEditor = {
    userId,
    documentId,
    userName,
    userColor,
    joinedAt: new Date(),
  };

  onlineEditors.push(editor);
  return editor;
}

export function leaveDocument(userId: string, documentId: string): boolean {
  const index = onlineEditors.findIndex(
    (e) => e.userId === userId && e.documentId === documentId
  );

  if (index === -1) return false;

  onlineEditors.splice(index, 1);
  return true;
}

export function getOnlineEditors(documentId: string): OnlineEditor[] {
  return onlineEditors.filter((e) => e.documentId === documentId);
}

export function getAllOnlineEditors(): OnlineEditor[] {
  return onlineEditors;
}

import { 
  DirectoryNode, 
  Document, 
  VersionSnapshot, 
  OnlineEditor, 
  User, 
  RegisteredUser,
  CursorPosition,
  EditorCursor
} from '@/types';
import { v4 as uuidv4 } from 'uuid';

declare global {
  var documentStore: {
    directoryTree: DirectoryNode[];
    documents: Map<string, Document>;
    versionSnapshots: Map<string, VersionSnapshot[]>;
    onlineEditors: OnlineEditor[];
    registeredUsers: Map<string, RegisteredUser>;
    emailToUserId: Map<string, string>;
    documentVersions: Map<string, number>;
    documentCursors: Map<string, Map<string, EditorCursor>>;
    userColorIndex: number;
    initialized: boolean;
  };
}

const userColors = [
  '#FF5733', '#33FF57', '#3357FF', '#FF33F5', '#FFD700',
  '#33FFF5', '#FF9933', '#5733FF', '#33FF99', '#FF3333',
  '#9933FF', '#33CCFF', '#FF66CC', '#66FF66', '#FF6633',
];

function initializeStore() {
  if (global.documentStore && global.documentStore.initialized) {
    return;
  }

  global.documentStore = {
    directoryTree: [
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
    ],
    documents: new Map([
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
    ]),
    versionSnapshots: new Map([
      ['doc-1', []],
      ['doc-2', []],
    ]),
    onlineEditors: [],
    registeredUsers: new Map(),
    emailToUserId: new Map(),
    documentVersions: new Map([
      ['doc-1', 1],
      ['doc-2', 1],
    ]),
    documentCursors: new Map(),
    userColorIndex: 0,
    initialized: true,
  };
}

initializeStore();

export function getNextUserColor(): string {
  const color = userColors[global.documentStore.userColorIndex % userColors.length];
  global.documentStore.userColorIndex++;
  return color;
}

export function getDirectoryTree(): DirectoryNode[] {
  return global.documentStore.directoryTree;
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
    global.documentStore.directoryTree.push(newDir);
  } else {
    const parent = findNodeById(global.documentStore.directoryTree, parentId);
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

  global.documentStore.documents.set(docId, newDoc);
  global.documentStore.versionSnapshots.set(docId, []);
  global.documentStore.documentVersions.set(docId, 1);

  const docNode: DirectoryNode = {
    id: docId,
    name,
    type: 'document',
    parentId,
  };

  if (parentId === null) {
    global.documentStore.directoryTree.push(docNode);
  } else {
    const parent = findNodeById(global.documentStore.directoryTree, parentId);
    if (parent && parent.type === 'directory') {
      if (!parent.children) parent.children = [];
      parent.children.push(docNode);
    }
  }

  return newDoc;
}

export function renameNode(nodeId: string, newName: string): boolean {
  const node = findNodeById(global.documentStore.directoryTree, nodeId);
  if (!node) return false;

  node.name = newName;

  if (node.type === 'document') {
    const doc = global.documentStore.documents.get(nodeId);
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
        global.documentStore.documents.delete(node.id);
        global.documentStore.versionSnapshots.delete(node.id);
        global.documentStore.onlineEditors = global.documentStore.onlineEditors.filter(
          (e) => e.documentId !== node.id
        );
        global.documentStore.documentVersions.delete(node.id);
        global.documentStore.documentCursors.delete(node.id);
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

  return deleteFromArray(global.documentStore.directoryTree, nodeId);
}

export function getDocument(docId: string): Document | undefined {
  return global.documentStore.documents.get(docId);
}

export function updateDocument(docId: string, content: string): Document | null {
  const doc = global.documentStore.documents.get(docId);
  if (!doc) return null;

  doc.content = content;
  doc.updatedAt = new Date();
  
  const currentVersion = global.documentStore.documentVersions.get(docId) || 1;
  global.documentStore.documentVersions.set(docId, currentVersion + 1);

  return doc;
}

export function getDocumentVersion(docId: string): number {
  return global.documentStore.documentVersions.get(docId) || 1;
}

export function createVersionSnapshot(
  docId: string,
  name: string,
  user: User
): VersionSnapshot | null {
  const doc = global.documentStore.documents.get(docId);
  if (!doc) return null;

  const snapshot: VersionSnapshot = {
    id: uuidv4(),
    documentId: docId,
    content: doc.content,
    name,
    createdAt: new Date(),
    createdBy: user,
  };

  if (!global.documentStore.versionSnapshots.has(docId)) {
    global.documentStore.versionSnapshots.set(docId, []);
  }
  global.documentStore.versionSnapshots.get(docId)!.push(snapshot);

  return snapshot;
}

export function getVersionSnapshots(docId: string): VersionSnapshot[] {
  return global.documentStore.versionSnapshots.get(docId) || [];
}

export function restoreVersion(docId: string, versionId: string): Document | null {
  const snapshots = global.documentStore.versionSnapshots.get(docId);
  if (!snapshots) return null;

  const snapshot = snapshots.find((s) => s.id === versionId);
  if (!snapshot) return null;

  const doc = global.documentStore.documents.get(docId);
  if (!doc) return null;

  doc.content = snapshot.content;
  doc.updatedAt = new Date();
  
  const currentVersion = global.documentStore.documentVersions.get(docId) || 1;
  global.documentStore.documentVersions.set(docId, currentVersion + 1);

  return doc;
}

export function joinDocument(
  userId: string,
  documentId: string,
  userName: string,
  userColor: string
): OnlineEditor {
  const existing = global.documentStore.onlineEditors.find(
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

  global.documentStore.onlineEditors.push(editor);
  return editor;
}

export function leaveDocument(userId: string, documentId: string): boolean {
  const index = global.documentStore.onlineEditors.findIndex(
    (e) => e.userId === userId && e.documentId === documentId
  );

  if (index === -1) return false;

  global.documentStore.onlineEditors.splice(index, 1);
  
  if (global.documentStore.documentCursors.has(documentId)) {
    global.documentStore.documentCursors.get(documentId)!.delete(userId);
  }

  return true;
}

export function getOnlineEditors(documentId: string): OnlineEditor[] {
  return global.documentStore.onlineEditors.filter((e) => e.documentId === documentId);
}

export function getAllOnlineEditors(): OnlineEditor[] {
  return global.documentStore.onlineEditors;
}

export function updateCursor(
  userId: string,
  documentId: string,
  userName: string,
  userColor: string,
  position: CursorPosition
): EditorCursor {
  if (!global.documentStore.documentCursors.has(documentId)) {
    global.documentStore.documentCursors.set(documentId, new Map());
  }

  const cursor: EditorCursor = {
    userId,
    documentId,
    userName,
    userColor,
    position,
  };

  global.documentStore.documentCursors.get(documentId)!.set(userId, cursor);
  return cursor;
}

export function getDocumentCursors(documentId: string): EditorCursor[] {
  const cursors = global.documentStore.documentCursors.get(documentId);
  if (!cursors) return [];
  return Array.from(cursors.values());
}

export function findUserByEmail(email: string): RegisteredUser | undefined {
  const userId = global.documentStore.emailToUserId.get(email);
  if (!userId) return undefined;
  return global.documentStore.registeredUsers.get(userId);
}

export function findUserById(userId: string): RegisteredUser | undefined {
  return global.documentStore.registeredUsers.get(userId);
}

export function createUser(
  email: string,
  passwordHash: string,
  name: string
): RegisteredUser {
  const userId = uuidv4();
  const color = getNextUserColor();

  const user: RegisteredUser = {
    id: userId,
    email,
    passwordHash,
    name,
    color,
    createdAt: new Date(),
  };

  global.documentStore.registeredUsers.set(userId, user);
  global.documentStore.emailToUserId.set(email, userId);

  return user;
}

export function getAllUsers(): RegisteredUser[] {
  return Array.from(global.documentStore.registeredUsers.values());
}

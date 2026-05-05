import { 
  DirectoryNode, 
  Document, 
  VersionSnapshot, 
  OnlineEditor, 
  User,
  EditorCursor
} from '@/types';

const API_BASE = '/api';
const WS_URL = typeof window !== 'undefined' 
  ? `ws://${window.location.hostname}:3003` 
  : 'ws://localhost:3003';

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('auth_token', token);
  } else {
    localStorage.removeItem('auth_token');
  }
}

export function getAuthToken(): string | null {
  if (authToken) return authToken;
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token');
  }
  return null;
}

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function register(email: string, password: string, name: string) {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || '注册失败');
  setAuthToken(data.token);
  return data;
}

export async function login(email: string, password: string) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || '登录失败');
  setAuthToken(data.token);
  return data;
}

export async function getCurrentUser(): Promise<{ user: User } | null> {
  const token = getAuthToken();
  if (!token) return null;

  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      setAuthToken(null);
      return null;
    }
    return response.json();
  } catch {
    return null;
  }
}

export function logout() {
  setAuthToken(null);
}

export async function getDirectoryTree(): Promise<DirectoryNode[]> {
  const response = await fetch(`${API_BASE}/directory`, {
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error('获取目录树失败');
  return response.json();
}

export async function createDirectory(name: string, parentId: string | null): Promise<DirectoryNode> {
  const response = await fetch(`${API_BASE}/directory`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name, parentId, type: 'directory' }),
  });
  if (!response.ok) throw new Error('创建目录失败');
  return response.json();
}

export async function createDocument(name: string, parentId: string | null): Promise<Document> {
  const response = await fetch(`${API_BASE}/documents`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name, parentId }),
  });
  if (!response.ok) throw new Error('创建文档失败');
  return response.json();
}

export async function renameNode(nodeId: string, newName: string): Promise<DirectoryNode> {
  const response = await fetch(`${API_BASE}/directory`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ nodeId, newName }),
  });
  if (!response.ok) throw new Error('重命名失败');
  return response.json();
}

export async function deleteNode(nodeId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/directory?nodeId=${encodeURIComponent(nodeId)}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error('删除失败');
}

export async function getDocument(id: string): Promise<Document> {
  const response = await fetch(`${API_BASE}/documents/${id}`, {
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error('获取文档失败');
  return response.json();
}

export async function updateDocument(id: string, content: string): Promise<Document> {
  const response = await fetch(`${API_BASE}/documents/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ content }),
  });
  if (!response.ok) throw new Error('更新文档失败');
  return response.json();
}

export async function getVersionSnapshots(docId: string): Promise<VersionSnapshot[]> {
  const response = await fetch(`${API_BASE}/documents/${docId}/versions`, {
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error('获取版本列表失败');
  return response.json();
}

export async function createVersionSnapshot(
  docId: string,
  name: string,
  user: User
): Promise<VersionSnapshot> {
  const response = await fetch(`${API_BASE}/documents/${docId}/versions`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ name, user }),
  });
  if (!response.ok) throw new Error('创建版本快照失败');
  return response.json();
}

export async function restoreVersion(docId: string, versionId: string): Promise<Document> {
  const response = await fetch(`${API_BASE}/documents/${docId}/versions/${versionId}/restore`, {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error('恢复版本失败');
  return response.json();
}

export async function getOnlineEditors(docId?: string): Promise<OnlineEditor[]> {
  const url = docId
    ? `${API_BASE}/online?documentId=${encodeURIComponent(docId)}`
    : `${API_BASE}/online`;
  const response = await fetch(url, {
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error('获取在线用户失败');
  return response.json();
}

export async function joinDocument(
  userId: string,
  documentId: string,
  userName: string,
  userColor: string
): Promise<OnlineEditor> {
  const response = await fetch(`${API_BASE}/online`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      userId,
      documentId,
      userName,
      userColor,
      action: 'join',
    }),
  });
  if (!response.ok) throw new Error('加入文档失败');
  return response.json();
}

export async function leaveDocument(userId: string, documentId: string): Promise<{ success: boolean }> {
  const response = await fetch(`${API_BASE}/online`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      userId,
      documentId,
      action: 'leave',
    }),
  });
  if (!response.ok) throw new Error('离开文档失败');
  return response.json();
}

export { WS_URL };

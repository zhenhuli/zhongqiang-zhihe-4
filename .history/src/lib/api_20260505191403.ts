import { DirectoryNode, Document, VersionSnapshot, OnlineEditor, User } from '@/types';

const API_BASE = '/api';

export async function getDirectoryTree(): Promise<DirectoryNode[]> {
  const response = await fetch(`${API_BASE}/directory`);
  if (!response.ok) throw new Error('获取目录树失败');
  return response.json();
}

export async function createDirectory(name: string, parentId: string | null): Promise<DirectoryNode> {
  const response = await fetch(`${API_BASE}/directory`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, parentId, type: 'directory' }),
  });
  if (!response.ok) throw new Error('创建目录失败');
  return response.json();
}

export async function createDocument(name: string, parentId: string | null): Promise<Document> {
  const response = await fetch(`${API_BASE}/documents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, parentId }),
  });
  if (!response.ok) throw new Error('创建文档失败');
  return response.json();
}

export async function renameNode(nodeId: string, newName: string): Promise<DirectoryNode> {
  const response = await fetch(`${API_BASE}/directory`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodeId, newName }),
  });
  if (!response.ok) throw new Error('重命名失败');
  return response.json();
}

export async function deleteNode(nodeId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/directory?nodeId=${encodeURIComponent(nodeId)}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('删除失败');
}

export async function getDocument(id: string): Promise<Document> {
  const response = await fetch(`${API_BASE}/documents/${id}`);
  if (!response.ok) throw new Error('获取文档失败');
  return response.json();
}

export async function updateDocument(id: string, content: string): Promise<Document> {
  const response = await fetch(`${API_BASE}/documents/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  if (!response.ok) throw new Error('更新文档失败');
  return response.json();
}

export async function getVersionSnapshots(docId: string): Promise<VersionSnapshot[]> {
  const response = await fetch(`${API_BASE}/documents/${docId}/versions`);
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
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, user }),
  });
  if (!response.ok) throw new Error('创建版本快照失败');
  return response.json();
}

export async function restoreVersion(docId: string, versionId: string): Promise<Document> {
  const response = await fetch(`${API_BASE}/documents/${docId}/versions/${versionId}/restore`, {
    method: 'POST',
  });
  if (!response.ok) throw new Error('恢复版本失败');
  return response.json();
}

export async function getOnlineEditors(docId?: string): Promise<OnlineEditor[]> {
  const url = docId
    ? `${API_BASE}/online?documentId=${encodeURIComponent(docId)}`
    : `${API_BASE}/online`;
  const response = await fetch(url);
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
    headers: { 'Content-Type': 'application/json' },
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
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      documentId,
      action: 'leave',
    }),
  });
  if (!response.ok) throw new Error('离开文档失败');
  return response.json();
}

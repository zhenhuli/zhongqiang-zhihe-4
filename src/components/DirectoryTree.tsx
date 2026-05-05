'use client';

import { useState, useEffect, useCallback } from 'react';
import { DirectoryNode } from '@/types';
import { getDirectoryTree, createDirectory, createDocument, renameNode, deleteNode } from '@/lib/api';
import DirectoryTreeNode from './DirectoryTreeNode';
import { InputModal, ConfirmModal } from './Modal';

interface DirectoryTreeProps {
  onSelectDocument: (docId: string) => void;
  selectedDocId: string | null;
  refreshTrigger: number;
}

type ModalType = 'createDirectory' | 'createDocument' | 'delete' | null;

export default function DirectoryTree({
  onSelectDocument,
  selectedDocId,
  refreshTrigger,
}: DirectoryTreeProps) {
  const [tree, setTree] = useState<DirectoryNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [modalParentId, setModalParentId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; type: 'directory' | 'document' } | null>(null);

  const fetchTree = async () => {
    try {
      setLoading(true);
      const data = await getDirectoryTree();
      setTree(data);
      setError(null);
    } catch (err) {
      setError('加载目录树失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTree();
  }, [refreshTrigger]);

  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const handleCreateDirectory = useCallback((parentId: string | null) => {
    setModalParentId(parentId);
    setActiveModal('createDirectory');
  }, []);

  const handleCreateDocument = useCallback((parentId: string | null) => {
    setModalParentId(parentId);
    setActiveModal('createDocument');
  }, []);

  const submitCreateDirectory = async (name: string) => {
    try {
      await createDirectory(name, modalParentId);
      if (modalParentId) {
        setExpandedNodes((prev) => new Set(prev).add(modalParentId));
      }
      fetchTree();
    } catch (err) {
      console.error('创建目录失败:', err);
    }
  };

  const submitCreateDocument = async (name: string) => {
    try {
      const doc = await createDocument(name, modalParentId);
      if (modalParentId) {
        setExpandedNodes((prev) => new Set(prev).add(modalParentId));
      }
      fetchTree();
      onSelectDocument(doc.id);
    } catch (err) {
      console.error('创建文档失败:', err);
    }
  };

  const handleRename = async (nodeId: string, newName: string) => {
    if (!newName || newName.trim() === '') {
      setEditingNodeId(null);
      return;
    }

    try {
      await renameNode(nodeId, newName.trim());
      fetchTree();
    } catch (err) {
      alert('重命名失败');
      console.error(err);
    } finally {
      setEditingNodeId(null);
    }
  };

  const handleDelete = useCallback((nodeId: string, nodeType: 'directory' | 'document') => {
    setDeleteTarget({ id: nodeId, type: nodeType });
    setActiveModal('delete');
  }, []);

  const submitDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteNode(deleteTarget.id);
      fetchTree();
    } catch (err) {
      console.error('删除失败:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">文档目录</h2>
          <div className="flex gap-2">
            <button
              onClick={() => handleCreateDirectory('root')}
              className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded text-gray-700 transition-colors"
              title="新建目录"
            >
              + 目录
            </button>
            <button
              onClick={() => handleCreateDocument('root')}
              className="px-2 py-1 text-sm bg-blue-500 hover:bg-blue-600 rounded text-white transition-colors"
              title="新建文档"
            >
              + 文档
            </button>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {tree.map((node) => (
          <DirectoryTreeNode
            key={node.id}
            node={node}
            level={0}
            expandedNodes={expandedNodes}
            selectedDocId={selectedDocId}
            editingNodeId={editingNodeId}
            onToggle={toggleNode}
            onSelectDocument={onSelectDocument}
            onCreateDirectory={handleCreateDirectory}
            onCreateDocument={handleCreateDocument}
            onStartEdit={setEditingNodeId}
            onRename={handleRename}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <InputModal
        isOpen={activeModal === 'createDirectory'}
        onClose={() => setActiveModal(null)}
        onSubmit={submitCreateDirectory}
        title="新建目录"
        placeholder="请输入目录名称"
        submitLabel="创建"
      />

      <InputModal
        isOpen={activeModal === 'createDocument'}
        onClose={() => setActiveModal(null)}
        onSubmit={submitCreateDocument}
        title="新建文档"
        placeholder="请输入文档名称"
        submitLabel="创建"
      />

      <ConfirmModal
        isOpen={activeModal === 'delete'}
        onClose={() => setActiveModal(null)}
        onConfirm={submitDelete}
        title="确认删除"
        message={
          deleteTarget?.type === 'directory'
            ? '确定要删除此目录及其所有内容吗？此操作不可恢复。'
            : '确定要删除此文档吗？此操作不可恢复。'
        }
        confirmLabel="删除"
        cancelLabel="取消"
      />
    </div>
  );
}

'use client';

import { useState, useRef, useEffect } from 'react';
import { DirectoryNode } from '@/types';

interface DirectoryTreeNodeProps {
  node: DirectoryNode;
  level: number;
  expandedNodes: Set<string>;
  selectedDocId: string | null;
  editingNodeId: string | null;
  onToggle: (nodeId: string) => void;
  onSelectDocument: (docId: string) => void;
  onCreateDirectory: (parentId: string | null) => void;
  onCreateDocument: (parentId: string | null) => void;
  onStartEdit: (nodeId: string) => void;
  onRename: (nodeId: string, newName: string) => void;
  onDelete: (nodeId: string, nodeType: 'directory' | 'document') => void;
}

export default function DirectoryTreeNode({
  node,
  level,
  expandedNodes,
  selectedDocId,
  editingNodeId,
  onToggle,
  onSelectDocument,
  onCreateDirectory,
  onCreateDocument,
  onStartEdit,
  onRename,
  onDelete,
}: DirectoryTreeNodeProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [editValue, setEditValue] = useState(node.name);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const isExpanded = expandedNodes.has(node.id);
  const isDirectory = node.type === 'directory';
  const isSelected = selectedDocId === node.id;
  const isEditing = editingNodeId === node.id;
  const hasChildren = node.children && node.children.length > 0;

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onRename(node.id, editValue);
    } else if (e.key === 'Escape') {
      onRename(node.id, '');
    }
  };

  const handleClick = () => {
    if (isDirectory) {
      onToggle(node.id);
    } else {
      onSelectDocument(node.id);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowMenu(!showMenu);
  };

  return (
    <div>
      <div
        className={`flex items-center group py-1 px-2 rounded cursor-pointer transition-colors ${
          isSelected
            ? 'bg-blue-100 text-blue-800'
            : 'hover:bg-gray-100 text-gray-700'
        }`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      >
        {isDirectory && (
          <span className="mr-1 text-gray-400 w-4 text-center">
            {hasChildren ? (isExpanded ? '▼' : '▶') : ''}
          </span>
        )}
        {!isDirectory && <span className="mr-1 w-4" />}

        <span className="mr-2">
          {isDirectory ? '📁' : '📄'}
        </span>

        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => onRename(node.id, editValue)}
            className="flex-1 px-1 py-0.5 border border-blue-500 rounded text-sm outline-none bg-white min-w-0"
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="text-sm truncate">{node.name}</span>
        )}

        {!isEditing && (
          <div className="relative ml-auto" ref={menuRef}>
            <button
              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
            >
              ⋮
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded shadow-lg py-1 z-50 min-w-32">
                {isDirectory && (
                  <>
                    <button
                      className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100 text-gray-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCreateDirectory(node.id);
                        setShowMenu(false);
                      }}
                    >
                      新建子目录
                    </button>
                    <button
                      className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100 text-gray-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCreateDocument(node.id);
                        setShowMenu(false);
                      }}
                    >
                      新建文档
                    </button>
                    <div className="border-t border-gray-100 my-1" />
                  </>
                )}
                <button
                  className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100 text-gray-700"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStartEdit(node.id);
                    setShowMenu(false);
                  }}
                >
                  重命名
                </button>
                <button
                  className="w-full text-left px-3 py-1.5 text-sm hover:bg-gray-100 text-red-600"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(node.id, node.type);
                    setShowMenu(false);
                  }}
                >
                  删除
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {isDirectory && isExpanded && hasChildren && (
        <div>
          {node.children!.map((child) => (
            <DirectoryTreeNode
              key={child.id}
              node={child}
              level={level + 1}
              expandedNodes={expandedNodes}
              selectedDocId={selectedDocId}
              editingNodeId={editingNodeId}
              onToggle={onToggle}
              onSelectDocument={onSelectDocument}
              onCreateDirectory={onCreateDirectory}
              onCreateDocument={onCreateDocument}
              onStartEdit={onStartEdit}
              onRename={onRename}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

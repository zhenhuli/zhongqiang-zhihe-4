import React, { useState, useEffect, useCallback } from 'react';
import { FileNode, DirectoryContent, StorageInfo } from './types';
import { api } from './services/api';

type ViewMode = 'list' | 'grid';

interface ModalState {
  type: 'create-folder' | 'rename' | 'move' | 'delete' | 'upload' | null;
  file?: FileNode;
}

interface ContextMenuState {
  x: number;
  y: number;
  file: FileNode;
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const getFileIcon = (type: 'file' | 'folder', name?: string): string => {
  if (type === 'folder') return '📁';
  
  if (!name) return '📄';
  
  const ext = name.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'jpg': case 'jpeg': case 'png': case 'gif': case 'svg': case 'webp':
      return '🖼️';
    case 'doc': case 'docx':
      return '📝';
    case 'xls': case 'xlsx':
      return '📊';
    case 'pdf':
      return '📕';
    case 'zip': case 'rar': case '7z':
      return '📦';
    case 'txt':
      return '📄';
    case 'mp3': case 'wav': case 'flac':
      return '🎵';
    case 'mp4': case 'avi': case 'mkv':
      return '🎬';
    default:
      return '📄';
  }
};

const App: React.FC = () => {
  const [currentDirectoryId, setCurrentDirectoryId] = useState<string>('root');
  const [directoryContent, setDirectoryContent] = useState<DirectoryContent | null>(null);
  const [searchResults, setSearchResults] = useState<FileNode[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [storageInfo, setStorageInfo] = useState<StorageInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [modal, setModal] = useState<ModalState>({ type: null });
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  
  const [newFolderName, setNewFolderName] = useState('');
  const [renameValue, setRenameValue] = useState('');
  const [moveTargetId, setMoveTargetId] = useState<string>('root');
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fetchDirectory = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const content = await api.getDirectory(id);
      setDirectoryContent(content);
      setCurrentDirectoryId(id);
      setIsSearching(false);
      setSearchResults([]);
      setSearchQuery('');
    } catch (err) {
      setError('获取目录失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStorageInfo = useCallback(async () => {
    try {
      const info = await api.getStorageInfo();
      setStorageInfo(info);
    } catch (err) {
      console.error('获取存储信息失败', err);
    }
  }, []);

  useEffect(() => {
    fetchDirectory('root');
    fetchStorageInfo();
  }, [fetchDirectory, fetchStorageInfo]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setIsSearching(false);
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      const results = await api.searchFiles(query);
      setSearchResults(results);
      setIsSearching(true);
    } catch (err) {
      setError('搜索失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    setLoading(true);
    setError(null);
    try {
      await api.createFolder(newFolderName, currentDirectoryId);
      setSuccess('文件夹创建成功');
      setModal({ type: null });
      setNewFolderName('');
      fetchDirectory(currentDirectoryId);
      fetchStorageInfo();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || '创建文件夹失败';
      setError(errorMessage);
      console.error('创建文件夹失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRename = async () => {
    if (!renameValue.trim() || !modal.file) return;

    setLoading(true);
    setError(null);
    try {
      await api.renameNode(modal.file.id, renameValue, modal.file.type);
      setSuccess('重命名成功');
      setModal({ type: null });
      setRenameValue('');
      fetchDirectory(currentDirectoryId);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('重命名失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!modal.file) return;

    setLoading(true);
    setError(null);
    try {
      await api.deleteNode(modal.file.id, modal.file.type);
      setSuccess('删除成功');
      setModal({ type: null });
      fetchDirectory(currentDirectoryId);
      fetchStorageInfo();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('删除失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMove = async () => {
    if (!modal.file) return;

    setLoading(true);
    setError(null);
    try {
      await api.moveNode(modal.file.id, moveTargetId);
      setSuccess('移动成功');
      setModal({ type: null });
      fetchDirectory(currentDirectoryId);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('移动失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (files: FileList | File[]) => {
    if (files.length === 0) return;

    setUploading(true);
    setError(null);
    let successCount = 0;
    let errorMessages: string[] = [];

    for (const file of Array.from(files)) {
      try {
        await api.uploadFile(file, currentDirectoryId);
        successCount++;
      } catch (err: any) {
        const errorMsg = err.response?.data?.error || err.message || '未知错误';
        errorMessages.push(`${file.name}: ${errorMsg}`);
        console.error('上传文件失败:', file.name, err);
      }
    }

    setUploading(false);
    if (successCount > 0) {
      setSuccess(`成功上传 ${successCount} 个文件`);
      fetchDirectory(currentDirectoryId);
      fetchStorageInfo();
      setTimeout(() => setSuccess(null), 3000);
    }
    
    if (errorMessages.length > 0) {
      setError(`上传失败: ${errorMessages.join(', ')}`);
    }
    
    if (successCount === files.length) {
      setModal({ type: null });
    }
  };

  const handleFileDownload = async (file: FileNode) => {
    try {
      await api.downloadFile(file.id);
    } catch (err) {
      setError('下载失败');
      console.error(err);
    }
  };

  const handleFileClick = (file: FileNode) => {
    if (file.type === 'folder') {
      fetchDirectory(file.id);
    } else {
      setSelectedFile(file);
    }
  };

  const handleContextMenu = (e: React.MouseEvent, file: FileNode) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      file
    });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  useEffect(() => {
    const handleClick = () => closeContextMenu();
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const openModal = (type: ModalState['type'], file?: FileNode) => {
    setModal({ type, file });
    if (file) {
      setRenameValue(file.name);
    }
    setMoveTargetId('root');
  };

  const closeModal = () => {
    setModal({ type: null });
    setNewFolderName('');
    setRenameValue('');
  };

  const renderBreadcrumb = () => {
    if (!directoryContent) return null;
    
    return (
      <div className="breadcrumb">
        {directoryContent.path.map((item, index) => (
          <React.Fragment key={item.id}>
            {index > 0 && <span className="breadcrumb-separator">/</span>}
            <span 
              className="breadcrumb-item"
              onClick={() => fetchDirectory(item.id)}
            >
              {item.name}
            </span>
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderFiles = () => {
    const files = isSearching ? searchResults : (directoryContent?.children || []);
    
    if (loading) {
      return <div className="loading">加载中...</div>;
    }

    if (files.length === 0) {
      return (
        <div className="empty-state">
          <div className="icon">📂</div>
          <h3>文件夹为空</h3>
          <p>上传文件或创建文件夹</p>
        </div>
      );
    }

    if (viewMode === 'grid') {
      return (
        <div className="file-grid">
          {files.map(file => (
            <div
              key={file.id}
              className={`file-card ${selectedFile?.id === file.id ? 'selected' : ''}`}
              onClick={() => handleFileClick(file)}
              onContextMenu={(e) => handleContextMenu(e, file)}
              onDoubleClick={() => file.type === 'file' && handleFileDownload(file)}
            >
              <div className="icon">{getFileIcon(file.type, file.name)}</div>
              <div className="name" title={file.name}>{file.name}</div>
              <div className="meta">
                {file.type === 'folder' 
                  ? `${directoryContent?.children.filter(c => c.parentId === file.id).length || 0} 项`
                  : formatFileSize(file.size)
                }
              </div>
              <div className="meta">{formatDate(file.updatedAt)}</div>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="file-list">
        {files.map(file => (
          <div
            key={file.id}
            className={`file-list-item ${selectedFile?.id === file.id ? 'selected' : ''}`}
            onClick={() => handleFileClick(file)}
            onContextMenu={(e) => handleContextMenu(e, file)}
            onDoubleClick={() => file.type === 'file' && handleFileDownload(file)}
          >
            <div className="icon">{getFileIcon(file.type, file.name)}</div>
            <div className="name">{file.name}</div>
            <div className="meta">
              {file.type === 'file' ? formatFileSize(file.size) : '文件夹'}
            </div>
            <div className="meta">{formatDate(file.updatedAt)}</div>
            <div className="actions">
              {file.type === 'file' && (
                <button
                  className="btn btn-sm btn-primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFileDownload(file);
                  }}
                >
                  下载
                </button>
              )}
              <button
                className="btn btn-sm btn-secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  openModal('rename', file);
                }}
              >
                重命名
              </button>
              <button
                className="btn btn-sm btn-danger"
                onClick={(e) => {
                  e.stopPropagation();
                  openModal('delete', file);
                }}
              >
                删除
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderFolderTree = () => {
    if (!directoryContent) return null;

    const renderFolder = (folder: FileNode, level: number = 0) => {
      const children = directoryContent.children.filter(
        c => c.type === 'folder' && c.parentId === folder.id
      );
      
      const isDisabled = modal.file && (
        modal.file.id === folder.id || 
        (modal.file.type === 'folder' && folder.path.startsWith(modal.file.path + '/'))
      );

      return (
        <div key={folder.id}>
          <div
            className={`folder-tree-item ${moveTargetId === folder.id ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
            style={{ paddingLeft: `${1 + level}rem` }}
            onClick={() => !isDisabled && setMoveTargetId(folder.id)}
          >
            <span>📁</span>
            <span>{folder.name}</span>
          </div>
          {children.map(child => renderFolder(child, level + 1))}
        </div>
      );
    };

    return (
      <div className="folder-tree">
        {renderFolder({ id: 'root', name: '根目录', path: '/', type: 'folder' } as FileNode)}
      </div>
    );
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>☁️ 在线网盘</h1>
        {storageInfo && (
          <div className="storage-bar">
            <div className="info">
              <span>存储空间</span>
              <span>{formatFileSize(storageInfo.used)} / {formatFileSize(storageInfo.limit)}</span>
            </div>
            <div className="progress">
              <div 
                className="progress-fill" 
                style={{ width: `${Math.min(storageInfo.percentage, 100)}%` }}
              />
            </div>
          </div>
        )}
      </header>

      <div className="container">
        <aside className="sidebar">
          <div className="actions">
            <button 
              className="btn btn-primary"
              onClick={() => openModal('upload')}
              disabled={uploading}
            >
              {uploading ? '⏳ 上传中...' : '📤 上传文件'}
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => openModal('create-folder')}
            >
              📁 新建文件夹
            </button>
          </div>
        </aside>

        <main className="main-content">
          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}

          {!isSearching && renderBreadcrumb()}
          {isSearching && (
            <div className="breadcrumb">
              <span>🔍 搜索结果: "{searchQuery}"</span>
              <button 
                className="btn btn-sm btn-secondary" 
                onClick={() => {
                  setIsSearching(false);
                  setSearchResults([]);
                  setSearchQuery('');
                }}
              >
                返回
              </button>
            </div>
          )}

          <div className="toolbar">
            <div className="search-box">
              <span>🔍</span>
              <input
                type="text"
                placeholder="搜索文件或文件夹..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <div className="view-toggle">
              <button
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                📋 列表
              </button>
              <button
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                🔲 网格
              </button>
            </div>
          </div>

          <div
            className={isDragging ? 'file-drop-zone dragging' : 'file-drop-zone'}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            style={{ display: 'none' }}
          >
            <div>📥 拖拽文件到这里上传</div>
          </div>

          {renderFiles()}
        </main>
      </div>

      {contextMenu && (
        <div 
          className="context-menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          {contextMenu.file.type === 'folder' && (
            <div 
              className="context-menu-item"
              onClick={() => fetchDirectory(contextMenu.file.id)}
            >
              📂 打开
            </div>
          )}
          {contextMenu.file.type === 'file' && (
            <div 
              className="context-menu-item"
              onClick={() => handleFileDownload(contextMenu.file)}
            >
              📥 下载
            </div>
          )}
          <div 
            className="context-menu-item"
            onClick={() => openModal('rename', contextMenu.file)}
          >
            ✏️ 重命名
          </div>
          <div 
            className="context-menu-item"
            onClick={() => openModal('move', contextMenu.file)}
          >
            📦 移动
          </div>
          <div 
            className="context-menu-item danger"
            onClick={() => openModal('delete', contextMenu.file)}
          >
            🗑️ 删除
          </div>
        </div>
      )}

      {modal.type && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modal.type === 'create-folder' && '新建文件夹'}
                {modal.type === 'rename' && '重命名'}
                {modal.type === 'delete' && '确认删除'}
                {modal.type === 'move' && '移动到...'}
                {modal.type === 'upload' && '上传文件'}
              </h2>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body">
              {modal.type === 'create-folder' && (
                <div className="form-group">
                  <label>文件夹名称</label>
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="请输入文件夹名称"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
                  />
                </div>
              )}

              {modal.type === 'rename' && (
                <>
                  <div className="form-group">
                    <label>当前名称</label>
                    <input type="text" value={modal.file?.name || ''} disabled />
                  </div>
                  <div className="form-group">
                    <label>新名称</label>
                    <input
                      type="text"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      placeholder="请输入新名称"
                      autoFocus
                      onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                    />
                  </div>
                </>
              )}

              {modal.type === 'delete' && (
                <div>
                  <p>确定要删除 <strong>{modal.file?.name}</strong> 吗？</p>
                  {modal.file?.type === 'folder' && (
                    <p style={{ color: '#e74c3c', marginTop: '0.5rem' }}>
                      ⚠️ 文件夹内的所有内容也将被删除
                    </p>
                  )}
                </div>
              )}

              {modal.type === 'move' && (
                <div className="form-group">
                  <label>选择目标文件夹</label>
                  {renderFolderTree()}
                </div>
              )}

              {modal.type === 'upload' && (
                <div className="form-group">
                  <input
                    type="file"
                    multiple
                    onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                    style={{ width: '100%' }}
                  />
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal}>
                取消
              </button>
              {modal.type === 'create-folder' && (
                <button 
                  className="btn btn-primary" 
                  onClick={handleCreateFolder}
                  disabled={!newFolderName.trim()}
                >
                  创建
                </button>
              )}
              {modal.type === 'rename' && (
                <button 
                  className="btn btn-primary" 
                  onClick={handleRename}
                  disabled={!renameValue.trim() || renameValue === modal.file?.name}
                >
                  重命名
                </button>
              )}
              {modal.type === 'delete' && (
                <button className="btn btn-danger" onClick={handleDelete}>
                  确认删除
                </button>
              )}
              {modal.type === 'move' && (
                <button className="btn btn-primary" onClick={handleMove}>
                  移动
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

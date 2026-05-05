'use client';

import dynamic from 'next/dynamic';
import { useRef, useEffect, useCallback, useState } from 'react';
import Quill from 'quill';
import 'react-quill/dist/quill.snow.css';
import { 
  User, 
  EditorCursor, 
  WSSyncContentMessage, 
  WSUserJoinMessage, 
  WSUserLeaveMessage, 
  WSUserCursorMessage,
  WSContentUpdateMessage,
  CursorPosition
} from '@/types';
import { CollaboratorCursor } from './CollaboratorCursor';

const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
  loading: () => <div className="h-64 flex items-center justify-center text-gray-500">加载编辑器中...</div>,
});

interface CollaborativeEditorProps {
  value: string;
  onChange: (value: string) => void;
  documentId: string;
  currentUser: User;
  version: number;
  onContentSync?: (content: string, version: number) => void;
  onRemoteUpdate?: (content: string) => void;
  wsJoinDocument: (docId: string, user: User) => void;
  wsLeaveDocument: (docId: string, userId: string) => void;
  wsUpdateCursor: (docId: string, userId: string, position: CursorPosition) => void;
  wsUpdateContent: (docId: string, userId: string, content: string, version: number) => void;
  onSyncContent: (msg: WSSyncContentMessage) => void;
  onUserJoin: (msg: WSUserJoinMessage) => void;
  onUserLeave: (msg: WSUserLeaveMessage) => void;
  onUserCursor: (msg: WSUserCursorMessage) => void;
  onContentUpdate: (msg: WSContentUpdateMessage) => void;
}

const modules = {
  toolbar: [
    [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
    [{ 'font': [] }],
    [{ 'size': ['small', false, 'large', 'huge'] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'color': [] }, { 'background': [] }],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    [{ 'indent': '-1'}, { 'indent': '+1' }],
    [{ 'align': [] }],
    ['link', 'image', 'code-block'],
    ['clean']
  ],
};

const formats = [
  'header', 'font', 'size',
  'bold', 'italic', 'underline', 'strike', 'blockquote', 'list', 'bullet', 'indent',
  'link', 'image', 'color', 'background', 'align', 'code-block'
];

export default function CollaborativeEditor({
  value,
  onChange,
  documentId,
  currentUser,
  version: initialVersion,
  onContentSync,
  onRemoteUpdate,
  wsJoinDocument,
  wsLeaveDocument,
  wsUpdateCursor,
  wsUpdateContent,
  onSyncContent,
  onUserJoin,
  onUserLeave,
  onUserCursor,
  onContentUpdate,
}: CollaborativeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<any>(null);
  const [version, setVersion] = useState(initialVersion);
  const [collaborators, setCollaborators] = useState<Map<string, EditorCursor>>(new Map());
  const isLocalChange = useRef(false);
  const ignoreNextChange = useRef(false);

  useEffect(() => {
    wsJoinDocument(documentId, currentUser);
    
    return () => {
      wsLeaveDocument(documentId, currentUser.id);
    };
  }, [documentId, currentUser, wsJoinDocument, wsLeaveDocument]);

  const handleSelectionChange = useCallback((range: any, source: string) => {
    if (source === 'user' && range) {
      const position: CursorPosition = {
        index: range.index,
        length: range.length,
      };
      wsUpdateCursor(documentId, currentUser.id, position);
    }
  }, [documentId, currentUser.id, wsUpdateCursor]);

  const handleChange = useCallback((newContent: string, delta: any, source: string, editor: any) => {
    if (ignoreNextChange.current) {
      ignoreNextChange.current = false;
      return;
    }

    if (source === 'user') {
      isLocalChange.current = true;
      onChange(newContent);
      wsUpdateContent(documentId, currentUser.id, newContent, version);
      setVersion(v => v + 1);
    }
  }, [documentId, currentUser.id, version, onChange, wsUpdateContent]);

  useEffect(() => {
    if (quillRef.current) {
      const quill = quillRef.current.getEditor?.() || quillRef.current;
      if (quill && typeof quill.on === 'function') {
        quill.on('selection-change', handleSelectionChange);
        return () => quill.off('selection-change', handleSelectionChange);
      }
    }
  }, [handleSelectionChange]);

  const handleSyncContentCallback = useCallback((msg: WSSyncContentMessage) => {
    if (msg.documentId !== documentId) return;
    
    setVersion(msg.version);
    setCollaborators(new Map(
      msg.cursors.map(c => [c.userId, c])
    ));
    
    if (msg.content !== value) {
      ignoreNextChange.current = true;
      onChange(msg.content);
    }
    
    onSyncContent(msg);
  }, [documentId, value, onChange, onSyncContent]);

  const handleUserJoinCallback = useCallback((msg: WSUserJoinMessage) => {
    if (msg.editor.documentId !== documentId) return;
    onUserJoin(msg);
  }, [documentId, onUserJoin]);

  const handleUserLeaveCallback = useCallback((msg: WSUserLeaveMessage) => {
    if (msg.documentId !== documentId) return;
    
    setCollaborators(prev => {
      const next = new Map(prev);
      next.delete(msg.userId);
      return next;
    });
    
    onUserLeave(msg);
  }, [documentId, onUserLeave]);

  const handleUserCursorCallback = useCallback((msg: WSUserCursorMessage) => {
    if (msg.documentId !== documentId || msg.userId === currentUser.id) return;
    
    setCollaborators(prev => {
      const next = new Map(prev);
      next.set(msg.userId, {
        userId: msg.userId,
        documentId: msg.documentId,
        userName: msg.userName,
        userColor: msg.userColor,
        position: msg.position,
      });
      return next;
    });
    
    onUserCursor(msg);
  }, [documentId, currentUser.id, onUserCursor]);

  const handleContentUpdateCallback = useCallback((msg: WSContentUpdateMessage) => {
    if (msg.documentId !== documentId || msg.userId === currentUser.id) return;
    
    setVersion(msg.version);
    ignoreNextChange.current = true;
    onChange(msg.content);
    onRemoteUpdate?.(msg.content);
    onContentUpdate(msg);
  }, [documentId, currentUser.id, onChange, onRemoteUpdate, onContentUpdate]);

  return (
    <div className="h-full flex flex-col relative" ref={containerRef}>
      <style jsx global>{`
        .quill {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .ql-container {
          flex: 1;
          overflow-y: auto;
          font-size: 14px;
        }
        .ql-editor {
          min-height: 200px;
          padding: 20px;
        }
        .ql-toolbar {
          border-top-left-radius: 4px;
          border-top-right-radius: 4px;
        }
        .ql-container {
          border-bottom-left-radius: 4px;
          border-bottom-right-radius: 4px;
        }
      `}</style>
      
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value}
        onChange={handleChange}
        modules={modules}
        formats={formats}
        placeholder="开始编写文档内容..."
      />

      {Array.from(collaborators.values()).map(cursor => (
        <CollaboratorCursor
          key={cursor.userId}
          cursor={cursor}
          containerRef={containerRef}
        />
      ))}
    </div>
  );
}

'use client';

import React, { useEffect, useRef } from 'react';
import { EditorCursor } from '@/types';

interface CollaboratorCursorProps {
  cursor: EditorCursor;
  containerRef: React.RefObject<HTMLDivElement>;
}

export function CollaboratorCursor({ cursor, containerRef }: CollaboratorCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !cursorRef.current) return;

    const editorContainer = containerRef.current.querySelector('.ql-editor');
    if (!editorContainer) return;

    const { index, length } = cursor.position;
    
    const tempRange = document.createRange();
    const selection = window.getSelection();
    
    let targetNode = editorContainer.firstChild;
    let currentIndex = 0;
    let foundNode: Node | null = null;
    let offsetInNode = 0;

    function traverse(node: Node): boolean {
      if (node.nodeType === Node.TEXT_NODE) {
        const textLength = (node.textContent || '').length;
        if (currentIndex + textLength > index) {
          foundNode = node;
          offsetInNode = index - currentIndex;
          return true;
        }
        currentIndex += textLength;
      }
      
      for (let i = 0; i < node.childNodes.length; i++) {
        if (traverse(node.childNodes[i])) {
          return true;
        }
      }
      return false;
    }

    if (targetNode) {
      traverse(targetNode);
    }

    if (foundNode) {
      try {
        const rect = getCaretCoordinates(foundNode, offsetInNode);
        if (rect && cursorRef.current) {
          const editorRect = editorContainer.getBoundingClientRect();
          const containerRect = containerRef.current.getBoundingClientRect();
          
          cursorRef.current.style.left = `${rect.left - editorRect.left + 10}px`;
          cursorRef.current.style.top = `${rect.top - editorRect.top + 10}px`;
          cursorRef.current.style.display = 'block';
        }
      } catch (e) {
        if (cursorRef.current) {
          cursorRef.current.style.display = 'none';
        }
      }
    } else {
      if (cursorRef.current) {
        cursorRef.current.style.display = 'none';
      }
    }
  }, [cursor.position, containerRef]);

  function getCaretCoordinates(node: Node, offset: number): DOMRect | null {
    const range = document.createRange();
    try {
      range.setStart(node, Math.min(offset, (node.textContent || '').length));
      range.collapse(true);
      return range.getBoundingClientRect();
    } catch (e) {
      return null;
    }
  }

  return (
    <div
      ref={cursorRef}
      className="absolute pointer-events-none z-50"
      style={{
        display: 'none',
        transition: 'left 0.1s, top 0.1s',
      }}
    >
      <div
        className="w-0.5 h-5"
        style={{ backgroundColor: cursor.userColor }}
      />
      <div
        className="absolute -top-5 left-0 px-1.5 py-0.5 rounded text-white text-xs whitespace-nowrap"
        style={{ backgroundColor: cursor.userColor }}
      >
        {cursor.userName}
      </div>
      {cursor.position.length > 0 && (
        <div
          className="absolute opacity-20 pointer-events-none"
          style={{
            backgroundColor: cursor.userColor,
            left: 0,
            top: 0,
            width: '4px',
            height: '20px',
          }}
        />
      )}
    </div>
  );
}

'use client';

import dynamic from 'next/dynamic';
import { useRef } from 'react';
import 'react-quill/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
  loading: () => <div className="h-64 flex items-center justify-center text-gray-500">加载编辑器中...</div>,
});

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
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

export default function RichTextEditor({ value, onChange, readOnly = false }: RichTextEditorProps) {
  return (
    <div className="h-full flex flex-col">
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
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        readOnly={readOnly}
        placeholder="开始编写文档内容..."
      />
    </div>
  );
}

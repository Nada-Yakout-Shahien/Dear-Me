import React, { useRef, useEffect } from 'react';
import { Bold, Italic, Underline, List, Quote, Link2, Code } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const handleFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div className="border-2 border-pastel-purple rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 border-b border-pastel-purple border-opacity-20 bg-pastel-purple bg-opacity-10">
        <button
          type="button"
          onClick={() => handleFormat('bold')}
          className="p-2 hover:bg-white rounded transition-colors"
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => handleFormat('italic')}
          className="p-2 hover:bg-white rounded transition-colors"
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => handleFormat('underline')}
          className="p-2 hover:bg-white rounded transition-colors"
          title="Underline"
        >
          <Underline className="w-4 h-4" />
        </button>
        
        <div className="w-px h-6 bg-pastel-purple bg-opacity-30 mx-1" />
        
        <button
          type="button"
          onClick={() => handleFormat('insertUnorderedList')}
          className="p-2 hover:bg-white rounded transition-colors"
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => handleFormat('formatBlock', '<blockquote>')}
          className="p-2 hover:bg-white rounded transition-colors"
          title="Quote"
        >
          <Quote className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            const url = prompt('Enter URL:');
            if (url) handleFormat('createLink', url);
          }}
          className="p-2 hover:bg-white rounded transition-colors"
          title="Insert Link"
        >
          <Link2 className="w-4 h-4" />
        </button>
        
        <div className="w-px h-6 bg-pastel-purple bg-opacity-30 mx-1" />
        
        <select
          onChange={(e) => handleFormat('fontSize', e.target.value)}
          className="px-2 py-1 text-sm border border-gray-300 rounded hover:bg-white transition-colors"
          defaultValue="3"
        >
          <option value="1">Small</option>
          <option value="3">Normal</option>
          <option value="5">Large</option>
          <option value="7">Huge</option>
        </select>
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="w-full min-h-[400px] p-4 focus:outline-none"
        style={{ fontFamily: 'Kalam, cursive' }}
        suppressContentEditableWarning
        data-placeholder={placeholder}
      />
    </div>
  );
}

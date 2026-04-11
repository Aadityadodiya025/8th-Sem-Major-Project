import React, { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import Placeholder from '@tiptap/extension-placeholder';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import { 
  Bold, Italic, List, ListOrdered, 
  Quote, Code, Heading1, Heading2, Highlighter
} from 'lucide-react';

const lowlight = createLowlight(common);

interface TipTapEditorProps {
  content: string;
  onChange: (content: string) => void;
}

const MenuBar = ({ editor }: { editor: any }) => {
  if (!editor) return null;

  const btnClass = "p-2 rounded-lg hover:bg-white/10 transition-colors text-slate-400 hover:text-white disabled:opacity-30";
  const activeClass = "bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30";

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 bg-white/[0.02] border-b border-white/5 rounded-t-3xl">
      <button
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        className={`${btnClass} ${editor.isActive('bold') ? activeClass : ''}`}
        title="Bold"
      >
        <Bold size={18} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        className={`${btnClass} ${editor.isActive('italic') ? activeClass : ''}`}
        title="Italic"
      >
        <Italic size={18} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHighlight().run()}
        className={`${btnClass} ${editor.isActive('highlight') ? activeClass : ''}`}
        title="Highlight"
      >
        <Highlighter size={18} />
      </button>
      
      <div className="w-px h-6 bg-white/10 mx-2" />
      
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={`${btnClass} ${editor.isActive('heading', { level: 1 }) ? activeClass : ''}`}
        title="Heading 1"
      >
        <Heading1 size={18} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={`${btnClass} ${editor.isActive('heading', { level: 2 }) ? activeClass : ''}`}
        title="Heading 2"
      >
        <Heading2 size={18} />
      </button>
      
      <div className="w-px h-6 bg-white/10 mx-2" />
      
      <button
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`${btnClass} ${editor.isActive('bulletList') ? activeClass : ''}`}
        title="Bullet List"
      >
        <List size={18} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={`${btnClass} ${editor.isActive('orderedList') ? activeClass : ''}`}
        title="Numbered List"
      >
        <ListOrdered size={18} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={`${btnClass} ${editor.isActive('blockquote') ? activeClass : ''}`}
        title="Quote"
      >
        <Quote size={18} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        className={`${btnClass} ${editor.isActive('codeBlock') ? activeClass : ''}`}
        title="Code Block"
      >
        <Code size={18} />
      </button>
    </div>
  );
};

export default function TipTapEditor({ content, onChange }: TipTapEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false, // We use lowlight for this
      }),
      Highlight.configure({
        HTMLAttributes: {
          class: 'bg-cyan-500/30 text-cyan-200 rounded px-1',
        },
      }),
      Placeholder.configure({
        placeholder: 'Start typing your thoughts here... or drop a document to analyze!',
        emptyEditorClass: 'is-editor-empty',
      }),
      CodeBlockLowlight.configure({
        lowlight,
        HTMLAttributes: {
          class: 'bg-slate-950 p-4 rounded-xl border border-white/10 font-mono text-sm overflow-x-auto my-4',
        },
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      // Send raw text to parent since our RAG logic and AI enhancer currently work best on raw text,
      // but ideally we could sync HTML. For now, we sync HTML so formatting is preserved.
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-invert prose-cyan max-w-none focus:outline-none min-h-[400px] p-6 text-slate-300',
      },
    },
  });

  // Effect to update editor content when parent changes it externally (e.g., AI apply)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  return (
    <div className="flex flex-col flex-1 h-full rounded-b-3xl">
      <MenuBar editor={editor} />
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <EditorContent editor={editor} />
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #475569;
          pointer-events: none;
          height: 0;
        }
        .prose p { margin-top: 0.5em; margin-bottom: 0.5em; }
        .prose h1 { margin-top: 1em; margin-bottom: 0.5em; font-weight: 800; color: white; }
        .prose h2 { margin-top: 1em; margin-bottom: 0.5em; font-weight: 700; color: white; }
        .prose ul { padding-left: 1.5em; list-style-type: disc; }
        .prose ol { padding-left: 1.5em; list-style-type: decimal; }
        .prose blockquote { border-left: 4px solid #8b5cf6; padding-left: 1em; font-style: italic; color: #94a3b8; }
      `}} />
    </div>
  );
}

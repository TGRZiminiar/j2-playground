import React, { useRef, useEffect } from 'react';
import type { TextBlock as TextBlockType } from '../../types/blocks';
import { useEditorStore } from '../../store/editorStore';

interface TextBlockProps {
  block: TextBlockType;
  onContextMenu: (e: React.MouseEvent, blockId: string, cursorPosition?: number) => void;
}

export const TextBlock: React.FC<TextBlockProps> = ({ block, onContextMenu }) => {
  const { updateTextBlock, selectedBlockId, setSelectedBlock, deleteBlock } = useEditorStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isSelected = selectedBlockId === block.id;
  const lastCursorPosition = useRef<number>(0);

  useEffect(() => {
    if (textareaRef.current) {
      // Auto-resize textarea
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [block.content]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateTextBlock(block.id, e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Delete block if empty and backspace is pressed
    if (e.key === 'Backspace' && block.content === '') {
      e.preventDefault();
      deleteBlock(block.id);
    }
  };

  // Track cursor position on every click and keyup
  const updateCursorPosition = () => {
    if (textareaRef.current) {
      lastCursorPosition.current = textareaRef.current.selectionStart;
    }
  };

  const handleMouseDown = () => {
    // Update cursor position immediately when mouse is pressed (before context menu)
    if (textareaRef.current) {
      // Let the browser update the cursor position first
      setTimeout(() => {
        if (textareaRef.current) {
          lastCursorPosition.current = textareaRef.current.selectionStart;
        }
      }, 0);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // IMPORTANT: Stop event from bubbling to parent div!

    // Use the last tracked cursor position
    onContextMenu(e, block.id, lastCursorPosition.current);
  };

  return (
    <div
      className={`group relative py-1 px-3 rounded-md transition-colors overflow-hidden ${
        isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
      }`}
      onClick={() => setSelectedBlock(block.id)}
      onContextMenu={handleContextMenu}
    >
      <textarea
        ref={textareaRef}
        value={block.content}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onClick={updateCursorPosition}
        onKeyUp={updateCursorPosition}
        onSelect={updateCursorPosition}
        onMouseDown={handleMouseDown}
        placeholder="Type text or right-click to add blocks..."
        className="w-full resize-none border-none outline-none bg-transparent text-gray-800 placeholder-gray-400 break-words whitespace-pre-wrap"
        rows={1}
        style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}
      />
    </div>
  );
};

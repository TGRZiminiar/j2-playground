import React from 'react';
import { BlockEditor } from '../components/Editor/BlockEditor';
import { VariablePanel } from '../components/VariablePanel/VariablePanel';
import { PreviewPanel } from '../components/Preview/PreviewPanel';

export const VisualBuilderPage: React.FC = () => {
  return (
    <div className="h-screen flex">
      {/* Left Sidebar - Variable Panel */}
      <VariablePanel />

      {/* Main Editor Area */}
      <BlockEditor />

      {/* Right Sidebar - Preview Panel */}
      <PreviewPanel />
    </div>
  );
};

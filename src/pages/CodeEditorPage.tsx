import React, { useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { EditorView } from '@codemirror/view';
import { useEditorStore } from '../store/editorStore';
import { blocksToJinja2 } from '../utils/templateSerializer';
import { renderTemplate } from '../utils/templateRenderer';
import { jinja2Language, jinja2Theme, jinja2Highlighting } from '../utils/jinja2Language';

export const CodeEditorPage: React.FC = () => {
  const { blocks, sampleData, updateSampleData } = useEditorStore();
  const generatedTemplate = blocksToJinja2(blocks);

  const [code, setCode] = useState(generatedTemplate);
  const [jsonData, setJsonData] = useState(JSON.stringify(sampleData, null, 2));
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [jsonError, setJsonError] = useState<string | null>(null);

  // Update code when blocks change
  React.useEffect(() => {
    setCode(blocksToJinja2(blocks));
  }, [blocks]);

  const handleJsonChange = (value: string) => {
    setJsonData(value);
    try {
      const parsed = JSON.parse(value);
      updateSampleData(parsed);
      setJsonError(null);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const handleRender = () => {
    try {
      // Parse JSON first
      let data = sampleData;
      try {
        data = JSON.parse(jsonData);
        setJsonError(null);
      } catch (err) {
        setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
        return;
      }

      const result = renderTemplate(code, data);
      if (result.error) {
        setError(result.error);
        setOutput('');
      } else {
        setOutput(result.result);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to render template');
      setOutput('');
    }
  };

  // Auto-render on code change (with debounce)
  React.useEffect(() => {
    const timer = setTimeout(() => {
      handleRender();
    }, 500);

    return () => clearTimeout(timer);
  }, [code, sampleData]);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* 3-Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Jinja2 Template Editor */}
        <div className="flex-1 flex flex-col border-r border-gray-200 bg-white min-w-0">
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3 border-b border-purple-800">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
              Jinja2 Template
            </h2>
          </div>
          <div className="flex-1 overflow-auto">
            <CodeMirror
              value={code}
              height="100%"
              extensions={[
                jinja2Language,
                jinja2Highlighting,
                EditorView.theme(jinja2Theme),
              ]}
              onChange={(value) => setCode(value)}
              basicSetup={{
                lineNumbers: true,
                highlightActiveLineGutter: true,
                highlightSpecialChars: true,
                history: true,
                foldGutter: true,
                drawSelection: true,
                dropCursor: true,
                allowMultipleSelections: true,
                indentOnInput: true,
                syntaxHighlighting: true,
                bracketMatching: true,
                closeBrackets: true,
                autocompletion: true,
                rectangularSelection: true,
                crosshairCursor: true,
                highlightActiveLine: true,
                highlightSelectionMatches: true,
                closeBracketsKeymap: true,
                defaultKeymap: true,
                searchKeymap: true,
                historyKeymap: true,
                foldKeymap: true,
                completionKeymap: true,
                lintKeymap: true,
              }}
            />
          </div>
        </div>

        {/* Middle: JSON Data Editor */}
        <div className="w-96 flex flex-col border-r border-gray-200 bg-white min-w-0 flex-shrink-0">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 border-b border-blue-800">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              JSON Data
            </h2>
          </div>
          <div className="flex-1 overflow-auto">
            <CodeMirror
              value={jsonData}
              height="100%"
              extensions={[javascript()]}
              onChange={handleJsonChange}
              basicSetup={{
                lineNumbers: true,
                highlightActiveLineGutter: true,
                highlightSpecialChars: true,
                history: true,
                foldGutter: true,
                drawSelection: true,
                indentOnInput: true,
                syntaxHighlighting: true,
                bracketMatching: true,
                closeBrackets: true,
                autocompletion: true,
                highlightActiveLine: true,
              }}
            />
          </div>
          {jsonError && (
            <div className="p-3 bg-red-50 border-t border-red-200">
              <div className="flex items-start gap-2">
                <svg className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="text-xs text-red-700">{jsonError}</div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Preview Output */}
        <div className="flex-1 flex flex-col bg-white min-w-0">
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-3 border-b border-green-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              Preview Output
            </h2>
            <button
              onClick={handleRender}
              className="px-3 py-1 bg-white text-green-700 text-xs font-medium rounded hover:bg-green-50 transition-colors"
            >
              ⚡ Render
            </button>
          </div>
          <div className="flex-1 overflow-auto p-4">
            {error ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="break-words overflow-wrap-anywhere">
                    <div className="text-sm font-semibold text-red-800">Render Error</div>
                    <div className="text-sm text-red-700 mt-1">{error}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap font-mono text-sm bg-gray-50 p-4 rounded-lg border border-gray-200 break-words overflow-wrap-anywhere">
                  {output || 'Output will appear here... (auto-renders after 500ms)'}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

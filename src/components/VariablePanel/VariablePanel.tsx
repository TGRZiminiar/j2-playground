import React from 'react';
import { useEditorStore } from '../../store/editorStore';

export const VariablePanel: React.FC = () => {
  const { variables } = useEditorStore();

  const handleCopyVariable = (variableName: string) => {
    // Copy to clipboard
    navigator.clipboard.writeText(`{{ ${variableName} }}`);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'string': return 'bg-green-100 text-green-700';
      case 'number': return 'bg-blue-100 text-blue-700';
      case 'boolean': return 'bg-purple-100 text-purple-700';
      case 'object': return 'bg-orange-100 text-orange-700';
      case 'array': return 'bg-pink-100 text-pink-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="w-72 bg-white border-r border-gray-200 p-6 overflow-y-auto shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          Variables
        </h2>
        <p className="text-xs text-gray-500 mt-1">Click to copy template syntax</p>
      </div>

      <div className="space-y-3">
        {variables.map((variable) => (
          <div
            key={variable.name}
            className="group p-3 bg-gradient-to-br from-gray-50 to-white rounded-lg border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer"
            onClick={() => handleCopyVariable(variable.name)}
            title="Click to copy"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="font-mono text-sm font-bold text-gray-900">
                  {variable.name}
                </div>
                <div className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1.5 font-medium ${getTypeColor(variable.type)}`}>
                  {variable.type}
                </div>
                {variable.description && (
                  <div className="text-xs text-gray-600 mt-2">
                    {variable.description}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopyVariable(variable.name);
                }}
                className="opacity-0 group-hover:opacity-100 p-1.5 text-blue-600 hover:bg-blue-100 rounded transition-all"
                title="Copy to clipboard"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              </button>
            </div>

            <div className="mt-3 text-xs font-mono bg-white px-2 py-1.5 rounded border border-gray-300 text-gray-700 shadow-sm">
              {'{{ ' + variable.name + ' }}'}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-xs font-bold text-blue-900">Pro Tip</div>
        </div>
        <div className="text-xs text-blue-700 leading-relaxed">
          Click on any variable card to instantly copy its Jinja2 syntax
        </div>
      </div>
    </div>
  );
};

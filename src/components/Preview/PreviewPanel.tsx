import React, { useState, useMemo } from "react"
import { useEditorStore } from "../../store/editorStore"
import {
  blocksToJinja2,
  formatJinja2Template,
} from "../../utils/templateSerializer"
import { renderTemplate } from "../../utils/templateRenderer"

export const PreviewPanel: React.FC = () => {
  const { blocks, sampleData, updateSampleData } = useEditorStore()
  const [showTemplate, setShowTemplate] = useState(false)
  const [jsonInput, setJsonInput] = useState(
    JSON.stringify(sampleData, null, 2)
  )
  const [jsonError, setJsonError] = useState<string | null>(null)

  // Generate Jinja2 template
  const template = useMemo(() => {
    return formatJinja2Template(blocksToJinja2(blocks))
  }, [blocks])

  // Render the template
  const { result, error } = useMemo(() => {
    return renderTemplate(template, sampleData)
  }, [template, sampleData])

  const handleJsonChange = (value: string) => {
    setJsonInput(value)

    try {
      const parsed = JSON.parse(value)
      updateSampleData(parsed)
      setJsonError(null)
    } catch (e) {
      setJsonError(e instanceof Error ? e.message : "Invalid JSON")
    }
  }

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(template)
  }

  const handleCopyResult = () => {
    navigator.clipboard.writeText(result)
  }

  return (
    <div className="flex-1 flex flex-col bg-white border-l border-gray-200 max-w-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-900">Preview</h2>

        <div className="flex gap-2">
          <button
            onClick={() => setShowTemplate(!showTemplate)}
            className={`px-3 py-1.5 text-sm font-medium rounded transition-colors ${
              showTemplate
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
          >
            {showTemplate ? "Hide Template" : "Show Template"}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Template View (optional) */}
        {showTemplate && (
          <div className="border-b border-gray-200 bg-gray-50">
            <div className="px-4 py-2 flex items-center justify-between bg-gray-100 border-b border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700">
                Jinja2 Template
              </h3>
              <button
                onClick={handleCopyTemplate}
                className="px-2 py-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                Copy
              </button>
            </div>
            <pre className="p-4 text-sm font-mono overflow-auto max-h-64 bg-gray-50 whitespace-pre-wrap break-words">
              {template}
            </pre>
          </div>
        )}

        {/* Sample Data Editor */}
        <div className="border-b border-gray-200">
          <div className="px-4 py-2 bg-gray-100 border-b border-gray-200 ">
            <h3 className="text-sm font-semibold text-gray-700">
              Sample Data (JSON)
            </h3>
            {jsonError && (
              <div className="mt-1 text-xs text-red-600">{jsonError}</div>
            )}
          </div>
          <textarea
            value={jsonInput}
            onChange={(e) => handleJsonChange(e.target.value)}
            className="w-full p-4 text-sm font-mono resize-none border-none outline-none min-h-[300px] h-[300px]"
            placeholder='{"name": "John", "age": 30}'
          />
        </div>

        {/* Rendered Output */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 py-2 flex items-center justify-between bg-gray-100 border-b border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700">
              Rendered Output
            </h3>
            <button
              onClick={handleCopyResult}
              className="px-2 py-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              Copy
            </button>
          </div>

          <div className="flex-1 overflow-auto p-4">
            {error ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                <div className="font-semibold mb-1">Rendering Error:</div>
                {error}
              </div>
            ) : (
              <pre className="text-sm whitespace-pre-wrap font-sans text-gray-800 break-words overflow-wrap-anywhere">
                {result || (
                  <span className="text-gray-400 italic">No output yet</span>
                )}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

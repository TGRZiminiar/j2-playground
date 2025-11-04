import React, { useState } from "react"
import { v4 as uuidv4 } from "uuid"
import { useEditorStore } from "../../store/editorStore"
import { TextBlock } from "./TextBlock"
import { ConditionalBlock } from "./ConditionalBlock"
import {
  EditorContextMenu,
  type ContextMenuItem,
} from "../ContextMenu/EditorContextMenu"
import type {
  TextBlock as TextBlockType,
  ConditionalBlock as ConditionalBlockType,
  ConditionalBranch,
} from "../../types/blocks"
import { parseTemplate, validateTemplateStructure } from "../../utils/templateParser"

export const BlockEditor: React.FC = () => {
  const { blocks, addBlock, setBlocks, splitTextBlock } = useEditorStore()
  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
    blockId: string | null
    cursorPosition?: number
  } | null>(null)
  const [showImportModal, setShowImportModal] = useState(false)
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState<string | null>(null)

  const handleContextMenu = (e: React.MouseEvent, blockId: string, cursorPosition?: number) => {
    e.preventDefault()
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      blockId,
      cursorPosition,
    })
  }

  const handleAddTextBlock = (afterBlockId?: string) => {
    const newBlock: TextBlockType = {
      id: uuidv4(),
      type: "text",
      content: "",
      parentId: null,
    }

    addBlock(newBlock, afterBlockId)
  }

  const handleAddConditionalBlock = (afterBlockId?: string, shouldSplit?: boolean, cursorPos?: number) => {
    // If we should split and have cursor position, split first
    if (shouldSplit && afterBlockId && cursorPos !== undefined) {
      const block = blocks.find(b => b.id === afterBlockId)
      if (block && block.type === 'text') {
        // Split the block and get the first block's ID
        const firstBlockId = splitTextBlock(afterBlockId, cursorPos)

        // Wait for state update, then add conditional after the first block
        setTimeout(() => {
          const newBranch: ConditionalBranch = {
            id: uuidv4(),
            branchType: "if",
            conditionGroups: [
              {
                id: uuidv4(),
                operator: "AND",
                conditions: [
                  {
                    id: uuidv4(),
                    leftOperand: "",
                    operator: "==",
                    rightOperand: "",
                  },
                ],
              },
            ],
            groupOperator: "AND",
            children: [],
          }

          const newBlock: ConditionalBlockType = {
            id: uuidv4(),
            type: "conditional",
            parentId: null,
            branches: [newBranch],
          }

          // Add the conditional after the first block (which is now at the split point)
          addBlock(newBlock, firstBlockId)
        }, 50)
        return
      }
    }

    // Regular add without split
    const newBranch: ConditionalBranch = {
      id: uuidv4(),
      branchType: "if",
      conditionGroups: [
        {
          id: uuidv4(),
          operator: "AND",
          conditions: [
            {
              id: uuidv4(),
              leftOperand: "",
              operator: "==",
              rightOperand: "",
            },
          ],
        },
      ],
      groupOperator: "AND",
      children: [],
    }

    const newBlock: ConditionalBlockType = {
      id: uuidv4(),
      type: "conditional",
      parentId: null,
      branches: [newBranch],
    }

    addBlock(newBlock, afterBlockId)
  }

  const handleImport = () => {
    // Validate first
    const validation = validateTemplateStructure(importText)
    if (!validation.valid) {
      setImportError(validation.error || 'Invalid template structure')
      return
    }

    try {
      // Parse template to blocks
      const parsedBlocks = parseTemplate(importText)

      // Replace current blocks
      setBlocks(parsedBlocks)

      // Close modal
      setShowImportModal(false)
      setImportText('')
      setImportError(null)
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Failed to parse template')
    }
  }

  // Determine if right-clicked block is a text block
  const rightClickedBlock = blocks.find(b => b.id === contextMenu?.blockId)
  const isTextBlock = rightClickedBlock?.type === 'text'
  const textBlockContent = isTextBlock ? (rightClickedBlock as TextBlockType).content : ''
  const hasCursorPosition = contextMenu?.cursorPosition !== undefined

  // Only split if text block has content and cursor is not at the very end
  const shouldSplit = isTextBlock &&
                      textBlockContent.length > 0 &&
                      hasCursorPosition &&
                      contextMenu?.cursorPosition !== undefined &&
                      contextMenu.cursorPosition < textBlockContent.length

  const contextMenuItems: ContextMenuItem[] = [
    {
      label: "Add Text Block",
      icon: (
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
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      ),
      onClick: () => {
        handleAddTextBlock(contextMenu?.blockId || undefined)
      },
    },
    {
      label: shouldSplit ? "Add Conditional (Split Here)" : "Add Conditional Block",
      icon: (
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
            d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
      onClick: () => {
        // If we should split, do it; otherwise just add conditional
        if (shouldSplit && contextMenu?.blockId) {
          handleAddConditionalBlock(contextMenu.blockId, true, contextMenu.cursorPosition)
        } else {
          handleAddConditionalBlock(contextMenu?.blockId || undefined)
        }
      },
    },
  ]

  return (
    <div className="flex-1 bg-white overflow-y-auto overflow-x-hidden">
      <div className="max-w-4xl mx-auto p-6 overflow-x-hidden">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Jinja2 Template Builder
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Right-click anywhere to add blocks. Build your template visually.
            </p>
          </div>
          <button
            onClick={() => setShowImportModal(true)}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Import Template
          </button>
        </div>

        {/* Editor Canvas */}
        <div
          className="min-h-96 border border-gray-200 rounded-lg p-4 bg-gray-50 overflow-x-hidden"
          onContextMenu={(e) => handleContextMenu(e, "")}
        >
          {blocks.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="mb-4">Right-click to add your first block</p>
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => handleAddTextBlock()}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  Add Text Block
                </button>
                <button
                  onClick={() => handleAddConditionalBlock()}
                  className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
                >
                  Add Conditional Block
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {blocks.map((block) => {
                if (block.type === "text") {
                  return (
                    <TextBlock
                      key={block.id}
                      block={block as TextBlockType}
                      onContextMenu={handleContextMenu}
                    />
                  )
                } else if (block.type === "conditional") {
                  return (
                    <ConditionalBlock
                      key={block.id}
                      block={block as ConditionalBlockType}
                      onContextMenu={handleContextMenu}
                    />
                  )
                }
                return null
              })}
            </div>
          )}
        </div>

        {/* Quick Add Buttons */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => handleAddTextBlock()}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            + Text Block
          </button>
          <button
            onClick={() => handleAddConditionalBlock()}
            className="px-4 py-2 text-sm bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
          >
            + Conditional Block
          </button>
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <EditorContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenuItems}
          onClose={() => setContextMenu(null)}
        />
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                Import Jinja2 Template
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Paste your Jinja2 template to convert it into visual blocks
              </p>
            </div>

            <div className="p-6">
              <textarea
                value={importText}
                onChange={(e) => {
                  setImportText(e.target.value)
                  setImportError(null)
                }}
                placeholder="Paste your Jinja2 template here...

Example:
Hello {{ name }}
{% if age >= 18 %}
You are an adult
{% else %}
You are a minor
{% endif %}"
                className="w-full h-64 p-3 border border-gray-300 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />

              {importError && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <div className="text-sm font-semibold text-red-800">Parse Error</div>
                    <div className="text-sm text-red-700 mt-1">{importError}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowImportModal(false)
                  setImportText('')
                  setImportError(null)
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                disabled={!importText.trim()}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

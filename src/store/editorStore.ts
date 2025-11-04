import { create } from "zustand"
import { v4 as uuidv4 } from "uuid"
import type {
  Block,
  Variable,
  EditorState,
  TextBlock,
  ConditionalBlock,
  ConditionalBranch,
} from "../types/blocks"

interface EditorStore extends EditorState {
  // Actions
  addBlock: (block: Block, afterBlockId?: string) => void
  updateBlock: (blockId: string, updates: Partial<Block>) => void
  deleteBlock: (blockId: string) => void
  moveBlock: (blockId: string, targetIndex: number) => void
  setSelectedBlock: (blockId: string | null) => void
  updateSampleData: (data: Record<string, unknown>) => void
  setBlocks: (blocks: Block[]) => void

  // Block-specific actions
  updateTextBlock: (blockId: string, content: string) => void
  updateConditionalBranch: (
    blockId: string,
    branchId: string,
    updates: Partial<ConditionalBranch>
  ) => void
  addBranchToConditional: (blockId: string, branchType: "elif" | "else") => void
  splitTextBlock: (blockId: string, cursorPosition: number) => string // Returns first block ID
}

// Default variables for the playground
const defaultVariables: Variable[] = [
  { name: "name", type: "string", description: "User name" },
  { name: "context", type: "string", description: "Current context" },
  { name: "age", type: "number", description: "User age" },
  { name: "isActive", type: "boolean", description: "User active status" },
  { name: "role", type: "string", description: "User role" },
  { name: "department", type: "string", description: "User department" },
  { name: "final_time_result", type: "string", description: "User department" },
]

// Default sample data
const defaultSampleData: Record<string, unknown> = {
  name: "John Doe",
  context: "something",
  age: 30,
  isActive: true,
  role: "admin",
  department: "engineering",
}

// Initial blocks
const initialBlocks: Block[] = [
  {
    id: uuidv4(),
    type: "text",
    content: "Welcome to the Jinja2 Prompt Builder!",
    parentId: null,
  } as TextBlock,
]

export const useEditorStore = create<EditorStore>((set) => ({
  // Initial state
  blocks: initialBlocks,
  variables: defaultVariables,
  sampleData: defaultSampleData,
  selectedBlockId: null,

  // Actions
  addBlock: (block, afterBlockId) =>
    set((state) => {
      const newBlocks = [...state.blocks]

      if (afterBlockId) {
        const index = newBlocks.findIndex((b) => b.id === afterBlockId)
        if (index !== -1) {
          newBlocks.splice(index + 1, 0, block)
        } else {
          newBlocks.push(block)
        }
      } else {
        newBlocks.push(block)
      }

      return { blocks: newBlocks }
    }),

  updateBlock: (blockId, updates) =>
    set((state) => ({
      blocks: state.blocks.map((block) =>
        block.id === blockId ? ({ ...block, ...updates } as Block) : block
      ),
    })),

  deleteBlock: (blockId) =>
    set((state) => {
      // First check if it's a top-level block
      const isTopLevel = state.blocks.some((b) => b.id === blockId)

      if (isTopLevel) {
        return {
          blocks: state.blocks.filter((block) => block.id !== blockId),
          selectedBlockId:
            state.selectedBlockId === blockId ? null : state.selectedBlockId,
        }
      }

      // If not top-level, it might be inside a conditional block
      return {
        blocks: state.blocks.map((block) => {
          if (block.type === "conditional") {
            const conditionalBlock = block as ConditionalBlock
            return {
              ...block,
              branches: conditionalBlock.branches.map((branch) => ({
                ...branch,
                children: branch.children.filter(
                  (child) => child.id !== blockId
                ),
              })),
            }
          }
          return block
        }),
        selectedBlockId:
          state.selectedBlockId === blockId ? null : state.selectedBlockId,
      }
    }),

  moveBlock: (blockId, targetIndex) =>
    set((state) => {
      const blocks = [...state.blocks]
      const sourceIndex = blocks.findIndex((b) => b.id === blockId)

      if (sourceIndex === -1) return state

      const [block] = blocks.splice(sourceIndex, 1)
      blocks.splice(targetIndex, 0, block)

      return { blocks }
    }),

  setSelectedBlock: (blockId) => set({ selectedBlockId: blockId }),

  updateSampleData: (data) => set({ sampleData: data }),

  setBlocks: (blocks) => set({ blocks }),

  updateTextBlock: (blockId, content) =>
    set((state) => ({
      blocks: state.blocks.map((block) => {
        // Check if this is the text block we're updating
        if (block.id === blockId && block.type === "text") {
          return { ...block, content }
        }

        // If this is a conditional block, check its children
        if (block.type === "conditional") {
          const conditionalBlock = block as ConditionalBlock
          const updatedBranches = conditionalBlock.branches.map((branch) => ({
            ...branch,
            children: branch.children.map((child) =>
              child.id === blockId && child.type === "text"
                ? { ...child, content }
                : child
            ),
          }))

          // Only update if something actually changed
          if (
            JSON.stringify(updatedBranches) !==
            JSON.stringify(conditionalBlock.branches)
          ) {
            return { ...block, branches: updatedBranches }
          }
        }

        return block
      }),
    })),

  updateConditionalBranch: (blockId, branchId, updates) =>
    set((state) => ({
      blocks: state.blocks.map((block) => {
        if (block.id === blockId && block.type === "conditional") {
          const conditionalBlock = block as ConditionalBlock
          return {
            ...block,
            branches: conditionalBlock.branches.map((branch) =>
              branch.id === branchId ? { ...branch, ...updates } : branch
            ),
          }
        }
        return block
      }),
    })),

  addBranchToConditional: (blockId, branchType) =>
    set((state) => ({
      blocks: state.blocks.map((block) => {
        if (block.id === blockId && block.type === "conditional") {
          const conditionalBlock = block as ConditionalBlock
          const newBranch: ConditionalBranch = {
            id: uuidv4(),
            branchType,
            conditionGroups:
              branchType === "else"
                ? []
                : [
                    {
                      id: uuidv4(),
                      operator: "AND",
                      conditions: [],
                    },
                  ],
            groupOperator: "AND",
            children: [],
          }

          return {
            ...block,
            branches: [...conditionalBlock.branches, newBranch],
          }
        }
        return block
      }),
    })),

  splitTextBlock: (blockId, cursorPosition) => {
    let firstBlockId = blockId

    set((state) => {
      const blockIndex = state.blocks.findIndex((b) => b.id === blockId)
      if (blockIndex === -1) return state

      const block = state.blocks[blockIndex]
      if (block.type !== "text") return state

      const textBlock = block as TextBlock
      const content = textBlock.content

      // Split content at cursor position
      const beforeCursor = content.slice(0, cursorPosition)
      const afterCursor = content.slice(cursorPosition)

      // Create two new blocks - keep the same ID for the first block
      const firstBlock: TextBlock = {
        ...textBlock,
        content: beforeCursor,
      }

      const secondBlock: TextBlock = {
        id: uuidv4(),
        type: "text",
        content: afterCursor,
        parentId: null,
      }

      firstBlockId = firstBlock.id

      // Replace the original block with two new blocks
      const newBlocks = [...state.blocks]
      newBlocks.splice(blockIndex, 1, firstBlock, secondBlock)

      return { blocks: newBlocks }
    })

    return firstBlockId
  },
}))

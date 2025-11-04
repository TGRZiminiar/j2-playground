import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { ConditionalBlock as ConditionalBlockType, ConditionalBranch, ConditionGroup as ConditionGroupType, TextBlock as TextBlockType } from '../../types/blocks';
import { useEditorStore } from '../../store/editorStore';
import { ConditionGroup } from '../ConditionBuilder/ConditionGroup';
import { TextBlock } from './TextBlock';

interface ConditionalBlockProps {
  block: ConditionalBlockType;
  onContextMenu: (e: React.MouseEvent, blockId: string) => void;
}

export const ConditionalBlock: React.FC<ConditionalBlockProps> = ({ block, onContextMenu }) => {
  const { updateConditionalBranch, addBranchToConditional, deleteBlock } = useEditorStore();

  const handleAddConditionGroup = (branchId: string, branch: ConditionalBranch) => {
    const newGroup: ConditionGroupType = {
      id: uuidv4(),
      operator: 'AND',
      conditions: [],
    };

    updateConditionalBranch(block.id, branchId, {
      conditionGroups: [...branch.conditionGroups, newGroup],
    });
  };

  const handleUpdateConditionGroup = (
    branchId: string,
    groupId: string,
    branch: ConditionalBranch,
    updates: Partial<ConditionGroupType>
  ) => {
    updateConditionalBranch(block.id, branchId, {
      conditionGroups: branch.conditionGroups.map((g) =>
        g.id === groupId ? { ...g, ...updates } : g
      ),
    });
  };

  const handleDeleteConditionGroup = (branchId: string, groupId: string, branch: ConditionalBranch) => {
    updateConditionalBranch(block.id, branchId, {
      conditionGroups: branch.conditionGroups.filter((g) => g.id !== groupId),
    });
  };

  const handleToggleGroupOperator = (branchId: string, branch: ConditionalBranch) => {
    updateConditionalBranch(block.id, branchId, {
      groupOperator: branch.groupOperator === 'AND' ? 'OR' : 'AND',
    });
  };

  const handleAddTextToBranch = (branchId: string, branch: ConditionalBranch) => {
    const newTextBlock: TextBlockType = {
      id: uuidv4(),
      type: 'text',
      content: '',
      parentId: block.id,
    };

    updateConditionalBranch(block.id, branchId, {
      children: [...branch.children, newTextBlock],
    });
  };

  const handleAddElif = () => {
    addBranchToConditional(block.id, 'elif');
  };

  const handleAddElse = () => {
    addBranchToConditional(block.id, 'else');
  };

  const canAddElse = !block.branches.some(b => b.branchType === 'else');

  return (
    <div className="my-3 border-l-4 border-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 rounded-r-lg shadow-sm hover:shadow-md transition-shadow">
      {block.branches.map((branch, branchIndex) => (
        <div key={branch.id} className="relative">
          {/* Branch Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-purple-100 to-purple-50 border-b border-purple-200">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-purple-900 uppercase px-2 py-1 bg-white rounded-md shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {branch.branchType}
              </span>

              {branch.branchType !== 'else' && branch.conditionGroups.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleGroupOperator(branch.id, branch);
                  }}
                  className="px-2.5 py-1 text-xs font-bold bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors shadow-sm"
                >
                  {branch.groupOperator}
                </button>
              )}

              {branchIndex === 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteBlock(block.id);
                  }}
                  className="ml-auto text-xs text-red-600 hover:text-red-700 font-medium hover:bg-red-50 px-2 py-1 rounded transition-colors"
                >
                  Delete Block
                </button>
              )}
            </div>
          </div>

          {/* Condition Groups (only for if/elif) */}
          {branch.branchType !== 'else' && (
            <div className="px-4 py-3 space-y-3 border-b border-purple-200">
              {branch.conditionGroups.map((group, groupIndex) => (
                <div key={group.id}>
                  {groupIndex > 0 && (
                    <div className="text-center my-2">
                      <span className="px-2 py-1 bg-purple-200 text-purple-900 text-xs font-bold rounded">
                        {branch.groupOperator}
                      </span>
                    </div>
                  )}
                  <ConditionGroup
                    group={group}
                    onUpdate={(updates) =>
                      handleUpdateConditionGroup(branch.id, group.id, branch, updates)
                    }
                    onDelete={() => handleDeleteConditionGroup(branch.id, group.id, branch)}
                    showDelete={branch.conditionGroups.length > 1}
                  />
                </div>
              ))}

              <button
                onClick={() => handleAddConditionGroup(branch.id, branch)}
                className="text-xs text-purple-600 hover:text-purple-800 font-medium"
              >
                + Add Condition Group
              </button>
            </div>
          )}

          {/* Branch Content */}
          <div className="px-4 py-2 space-y-1">
            {branch.children.length === 0 ? (
              <div className="text-sm text-gray-500 italic py-2">
                Empty branch - add content below
              </div>
            ) : (
              branch.children.map((child) => {
                if (child.type === 'text') {
                  return <TextBlock key={child.id} block={child as TextBlockType} onContextMenu={onContextMenu} />;
                }
                return null;
              })
            )}

            <button
              onClick={() => handleAddTextToBranch(branch.id, branch)}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              + Add Text
            </button>
          </div>
        </div>
      ))}

      {/* Add elif/else buttons */}
      <div className="px-4 py-2 bg-purple-50 border-t border-purple-200 flex gap-2">
        <button
          onClick={handleAddElif}
          className="px-3 py-1 text-xs font-medium bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
        >
          + Add Elif
        </button>

        {canAddElse && (
          <button
            onClick={handleAddElse}
            className="px-3 py-1 text-xs font-medium bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
          >
            + Add Else
          </button>
        )}
      </div>
    </div>
  );
};

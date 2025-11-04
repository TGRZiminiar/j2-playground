import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { ConditionGroup as ConditionGroupType, LogicalOperator, Condition } from '../../types/blocks';
import { ConditionRow } from './ConditionRow';

interface ConditionGroupProps {
  group: ConditionGroupType;
  onUpdate: (updates: Partial<ConditionGroupType>) => void;
  onDelete: () => void;
  showDelete: boolean;
}

export const ConditionGroup: React.FC<ConditionGroupProps> = ({
  group,
  onUpdate,
  onDelete,
  showDelete,
}) => {
  const handleAddCondition = () => {
    const newCondition: Condition = {
      id: uuidv4(),
      leftOperand: '',
      operator: '==',
      rightOperand: '',
    };

    onUpdate({
      conditions: [...group.conditions, newCondition],
    });
  };

  const handleUpdateCondition = (conditionId: string, updates: Partial<Condition>) => {
    onUpdate({
      conditions: group.conditions.map((c) =>
        c.id === conditionId ? { ...c, ...updates } : c
      ),
    });
  };

  const handleDeleteCondition = (conditionId: string) => {
    onUpdate({
      conditions: group.conditions.filter((c) => c.id !== conditionId),
    });
  };

  const handleOperatorChange = (operator: LogicalOperator) => {
    onUpdate({ operator });
  };

  return (
    <div className="border-l-4 border-blue-400 pl-4 space-y-3 py-2">
      {/* Group operator toggle */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-gray-500">Match</span>
        <div className="inline-flex rounded-md shadow-sm">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOperatorChange('AND');
            }}
            className={`px-3 py-1 text-xs font-medium border ${
              group.operator === 'AND'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            } rounded-l-md transition-colors`}
          >
            AND
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOperatorChange('OR');
            }}
            className={`px-3 py-1 text-xs font-medium border-t border-b border-r ${
              group.operator === 'OR'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            } rounded-r-md transition-colors`}
          >
            OR
          </button>
        </div>

        {showDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="ml-auto text-xs text-red-600 hover:text-red-800"
          >
            Delete Group
          </button>
        )}
      </div>

      {/* Conditions */}
      <div className="space-y-2">
        {group.conditions.map((condition, index) => (
          <ConditionRow
            key={condition.id}
            condition={condition}
            onUpdate={(updates) => handleUpdateCondition(condition.id, updates)}
            onDelete={() => handleDeleteCondition(condition.id)}
            showDelete={group.conditions.length > 1 || index > 0}
          />
        ))}
      </div>

      {/* Add condition button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleAddCondition();
        }}
        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
      >
        + Add Condition
      </button>
    </div>
  );
};

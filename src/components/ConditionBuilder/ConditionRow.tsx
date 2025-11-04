import React from 'react';
import type { Condition, ComparisonOperator } from '../../types/blocks';
import { useEditorStore } from '../../store/editorStore';

interface ConditionRowProps {
  condition: Condition;
  onUpdate: (updates: Partial<Condition>) => void;
  onDelete: () => void;
  showDelete: boolean;
}

const OPERATORS: { value: ComparisonOperator; label: string }[] = [
  { value: '==', label: 'equals' },
  { value: '!=', label: 'not equals' },
  { value: '>', label: 'greater than' },
  { value: '<', label: 'less than' },
  { value: '>=', label: 'greater or equal' },
  { value: '<=', label: 'less or equal' },
  { value: 'in', label: 'in' },
  { value: 'not in', label: 'not in' },
  { value: 'contains', label: 'contains' },
  { value: 'not contains', label: 'not contains' },
];

export const ConditionRow: React.FC<ConditionRowProps> = ({
  condition,
  onUpdate,
  onDelete,
  showDelete,
}) => {
  const { variables } = useEditorStore();

  // Check if the right operand is a known variable
  const isKnownVariable = variables.some(v => v.name === condition.rightOperand);
  const isNumber = !isNaN(Number(condition.rightOperand)) && condition.rightOperand.trim() !== '';
  const startsWithQuote = condition.rightOperand.startsWith('"') || condition.rightOperand.startsWith("'");

  // Determine the type indicator
  let typeIndicator = '';
  let typeColor = '';
  if (startsWithQuote) {
    typeIndicator = 'string (quoted)';
    typeColor = 'text-green-600';
  } else if (isNumber) {
    typeIndicator = 'number';
    typeColor = 'text-blue-600';
  } else if (isKnownVariable) {
    typeIndicator = 'variable';
    typeColor = 'text-purple-600';
  } else if (condition.rightOperand.trim()) {
    typeIndicator = 'string';
    typeColor = 'text-green-600';
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 p-3 bg-white rounded-lg border border-gray-300 shadow-sm hover:shadow-md transition-all" onClick={(e) => e.stopPropagation()}>
        {/* Left Operand - Variable selector */}
        <select
        value={condition.leftOperand}
        onChange={(e) => {
          e.stopPropagation();
          onUpdate({ leftOperand: e.target.value });
        }}
        onClick={(e) => e.stopPropagation()}
        className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium transition-all"
      >
        <option value="">Select variable</option>
        {variables.map((v) => (
          <option key={v.name} value={v.name}>
            {v.name}
          </option>
        ))}
      </select>

      {/* Operator selector */}
      <select
        value={condition.operator}
        onChange={(e) => {
          e.stopPropagation();
          onUpdate({ operator: e.target.value as ComparisonOperator });
        }}
        onClick={(e) => e.stopPropagation()}
        className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium transition-all"
      >
        {OPERATORS.map((op) => (
          <option key={op.value} value={op.value}>
            {op.label}
          </option>
        ))}
      </select>

      {/* Right Operand - Can be a variable or a value */}
      <input
        type="text"
        value={condition.rightOperand}
        onChange={(e) => {
          e.stopPropagation();
          onUpdate({ rightOperand: e.target.value });
        }}
        onClick={(e) => e.stopPropagation()}
        placeholder="Value or variable"
        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all overflow-hidden text-ellipsis"
      />

      {/* Delete button */}
      {showDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Delete condition"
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
      </div>

      {/* Type indicator */}
      {typeIndicator && (
        <div className="px-3 flex items-center gap-1.5">
          <span className="text-xs text-gray-500">Treated as:</span>
          <span className={`text-xs font-semibold ${typeColor}`}>{typeIndicator}</span>
          {!isKnownVariable && !startsWithQuote && !isNumber && condition.rightOperand.trim() && (
            <span className="text-xs text-gray-400 ml-1">(will be quoted in template)</span>
          )}
        </div>
      )}
    </div>
  );
};

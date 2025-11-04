import { v4 as uuidv4 } from 'uuid';
import type { Block, TextBlock, ConditionalBlock, ConditionalBranch, ConditionGroup, Condition, VariableBlock } from '../types/blocks';

/**
 * Parse a Jinja2 template string into blocks
 */
export function parseTemplate(template: string): Block[] {
  const lines = template.split('\n');
  return parseLines(lines, 0, lines.length).blocks;
}

interface ParseResult {
  blocks: Block[];
  endIndex: number;
}

/**
 * Parse lines from startIndex to endIndex
 */
function parseLines(lines: string[], startIndex: number, endIndex: number): ParseResult {
  const blocks: Block[] = [];
  let i = startIndex;

  while (i < endIndex) {
    const line = lines[i];
    const trimmed = line.trim();

    // Check for conditional block
    if (trimmed.startsWith('{% if ')) {
      const result = parseConditionalBlock(lines, i, endIndex);
      blocks.push(result.block);
      i = result.endIndex;
      continue;
    }

    // Check for end tags (shouldn't happen at top level)
    if (trimmed.startsWith('{% endif %}') || trimmed.startsWith('{% elif ') || trimmed.startsWith('{% else %}')) {
      break;
    }

    // Check for variable
    if (trimmed.startsWith('{{') && trimmed.endsWith('}}')) {
      const variableName = trimmed.slice(2, -2).trim();
      blocks.push({
        id: uuidv4(),
        type: 'variable',
        variableName,
        parentId: null,
      } as VariableBlock);
      i++;
      continue;
    }

    // Regular text line (skip empty lines)
    if (trimmed) {
      blocks.push({
        id: uuidv4(),
        type: 'text',
        content: line, // Keep original spacing
        parentId: null,
      } as TextBlock);
    }

    i++;
  }

  return { blocks, endIndex: i };
}

/**
 * Parse a conditional block starting at {% if %}
 */
function parseConditionalBlock(lines: string[], startIndex: number, maxIndex: number): { block: ConditionalBlock; endIndex: number } {
  const branches: ConditionalBranch[] = [];
  let i = startIndex;

  while (i < maxIndex) {
    const line = lines[i];
    const trimmed = line.trim();

    // Check for branch starts
    if (trimmed.startsWith('{% if ')) {
      const condition = extractCondition(trimmed, '{% if ', ' %}');
      const conditionGroups = parseCondition(condition);

      // Find where this branch ends
      const branchEnd = findBranchEnd(lines, i + 1, maxIndex);
      const childResult = parseLines(lines, i + 1, branchEnd);

      branches.push({
        id: uuidv4(),
        branchType: 'if',
        conditionGroups,
        groupOperator: 'AND',
        children: childResult.blocks,
      });

      i = branchEnd;
      continue;
    }

    if (trimmed.startsWith('{% elif ')) {
      const condition = extractCondition(trimmed, '{% elif ', ' %}');
      const conditionGroups = parseCondition(condition);

      const branchEnd = findBranchEnd(lines, i + 1, maxIndex);
      const childResult = parseLines(lines, i + 1, branchEnd);

      branches.push({
        id: uuidv4(),
        branchType: 'elif',
        conditionGroups,
        groupOperator: 'AND',
        children: childResult.blocks,
      });

      i = branchEnd;
      continue;
    }

    if (trimmed.startsWith('{% else %}')) {
      const branchEnd = findBranchEnd(lines, i + 1, maxIndex);
      const childResult = parseLines(lines, i + 1, branchEnd);

      branches.push({
        id: uuidv4(),
        branchType: 'else',
        conditionGroups: [],
        groupOperator: 'AND',
        children: childResult.blocks,
      });

      i = branchEnd;
      continue;
    }

    if (trimmed.startsWith('{% endif %}')) {
      i++;
      break;
    }

    i++;
  }

  const block: ConditionalBlock = {
    id: uuidv4(),
    type: 'conditional',
    parentId: null,
    branches,
  };

  return { block, endIndex: i };
}

/**
 * Find where a branch ends (next elif, else, or endif)
 */
function findBranchEnd(lines: string[], startIndex: number, maxIndex: number): number {
  let depth = 0;

  for (let i = startIndex; i < maxIndex; i++) {
    const trimmed = lines[i].trim();

    // Track nested if statements
    if (trimmed.startsWith('{% if ')) {
      depth++;
    }

    if (trimmed.startsWith('{% endif %}')) {
      if (depth === 0) {
        return i;
      }
      depth--;
    }

    // Only match elif/else at the same depth
    if (depth === 0) {
      if (trimmed.startsWith('{% elif ') || trimmed.startsWith('{% else %}')) {
        return i;
      }
    }
  }

  return maxIndex;
}

/**
 * Extract condition string from between tags
 */
function extractCondition(line: string, startTag: string, endTag: string): string {
  const start = line.indexOf(startTag) + startTag.length;
  const end = line.lastIndexOf(endTag);
  return line.slice(start, end).trim();
}

/**
 * Parse a condition string into ConditionGroups
 * Example: "age >= 18 and name == \"John\""
 */
function parseCondition(conditionStr: string): ConditionGroup[] {
  // Simple implementation - can be enhanced
  const conditions: Condition[] = [];

  // Split by 'and' / 'or' (case insensitive)
  const parts = conditionStr.split(/\s+(and|or)\s+/i);
  const operator = conditionStr.toLowerCase().includes(' or ') ? 'OR' : 'AND';

  // Parse each condition
  for (let i = 0; i < parts.length; i += 2) {
    const part = parts[i].trim();

    // Match: variable operator value
    const match = part.match(/^(\w+)\s*(==|!=|>=|<=|>|<|in|not in|contains|not contains)\s*(.+)$/);

    if (match) {
      const [, leftOperand, op, rightOperand] = match;

      conditions.push({
        id: uuidv4(),
        leftOperand: leftOperand.trim(),
        operator: op.trim() as any,
        rightOperand: rightOperand.trim().replace(/^["']|["']$/g, ''), // Remove quotes
      });
    }
  }

  return [
    {
      id: uuidv4(),
      operator,
      conditions,
    },
  ];
}

/**
 * Validate if a template string is valid Jinja2
 */
export function validateTemplateStructure(template: string): { valid: boolean; error?: string } {
  const lines = template.split('\n');
  const stack: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();

    if (trimmed.startsWith('{% if ')) {
      stack.push('if');
    } else if (trimmed.startsWith('{% for ')) {
      stack.push('for');
    } else if (trimmed.startsWith('{% endif %}')) {
      if (stack.pop() !== 'if') {
        return { valid: false, error: `Mismatched {% endif %} at line ${i + 1}` };
      }
    } else if (trimmed.startsWith('{% endfor %}')) {
      if (stack.pop() !== 'for') {
        return { valid: false, error: `Mismatched {% endfor %} at line ${i + 1}` };
      }
    }
  }

  if (stack.length > 0) {
    return { valid: false, error: `Unclosed {% ${stack[stack.length - 1]} %} tag` };
  }

  return { valid: true };
}

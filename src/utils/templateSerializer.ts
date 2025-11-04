import type { Block, ConditionalBlock, TextBlock, VariableBlock, Condition, ConditionGroup } from '../types/blocks';

// List of known variable names (should match the variables in the store)
const KNOWN_VARIABLES = ['name', 'context', 'age', 'isActive', 'role', 'department'];

/**
 * Converts a condition to Jinja2 syntax
 */
function conditionToJinja2(condition: Condition): string {
  const { leftOperand, operator, rightOperand } = condition;

  // Determine if rightOperand should be treated as a variable or a literal value
  let rightValue: string;

  // If it starts with quotes, it's already a string literal - use as-is
  if (rightOperand.startsWith('"') || rightOperand.startsWith("'")) {
    rightValue = rightOperand;
  }
  // If it's a number, use as-is
  else if (!isNaN(Number(rightOperand)) && rightOperand.trim() !== '') {
    rightValue = rightOperand;
  }
  // If it's "true" or "false", treat as boolean
  else if (rightOperand.toLowerCase() === 'true' || rightOperand.toLowerCase() === 'false') {
    rightValue = rightOperand.toLowerCase();
  }
  // If it matches a known variable name, treat as variable (no quotes)
  else if (KNOWN_VARIABLES.includes(rightOperand)) {
    rightValue = rightOperand;
  }
  // Otherwise, treat as a string literal and add quotes
  else if (rightOperand.trim() !== '') {
    rightValue = `"${rightOperand}"`;
  }
  // Empty value
  else {
    rightValue = '""';
  }

  switch (operator) {
    case '==':
      return `${leftOperand} == ${rightValue}`;
    case '!=':
      return `${leftOperand} != ${rightValue}`;
    case '>':
      return `${leftOperand} > ${rightValue}`;
    case '<':
      return `${leftOperand} < ${rightValue}`;
    case '>=':
      return `${leftOperand} >= ${rightValue}`;
    case '<=':
      return `${leftOperand} <= ${rightValue}`;
    case 'in':
      return `${leftOperand} in ${rightValue}`;
    case 'not in':
      return `${leftOperand} not in ${rightValue}`;
    case 'contains':
      return `${rightValue} in ${leftOperand}`;
    case 'not contains':
      return `${rightValue} not in ${leftOperand}`;
    default:
      return `${leftOperand} == ${rightValue}`;
  }
}

/**
 * Converts a condition group to Jinja2 syntax
 */
function conditionGroupToJinja2(group: ConditionGroup): string {
  if (group.conditions.length === 0) return '';

  const conditionStrings = group.conditions.map(c => conditionToJinja2(c));
  const operator = group.operator.toLowerCase();

  if (conditionStrings.length === 1) {
    return conditionStrings[0];
  }

  return `(${conditionStrings.join(` ${operator} `)})`;
}

/**
 * Converts multiple condition groups to Jinja2 syntax
 */
function conditionGroupsToJinja2(groups: ConditionGroup[], groupOperator: 'AND' | 'OR'): string {
  if (groups.length === 0) return '';

  const groupStrings = groups
    .map(g => conditionGroupToJinja2(g))
    .filter(s => s.length > 0);

  if (groupStrings.length === 0) return '';
  if (groupStrings.length === 1) return groupStrings[0];

  const operator = groupOperator.toLowerCase();
  return groupStrings.join(` ${operator} `);
}

/**
 * Converts blocks to Jinja2 template string
 */
export function blocksToJinja2(blocks: Block[], indentLevel = 0): string {
  const indent = '  '.repeat(indentLevel);
  let result = '';

  for (const block of blocks) {
    switch (block.type) {
      case 'text': {
        const textBlock = block as TextBlock;
        result += indent + textBlock.content + '\n';
        break;
      }

      case 'variable': {
        const varBlock = block as VariableBlock;
        result += indent + `{{ ${varBlock.variableName} }}` + '\n';
        break;
      }

      case 'conditional': {
        const condBlock = block as ConditionalBlock;

        for (let i = 0; i < condBlock.branches.length; i++) {
          const branch = condBlock.branches[i];

          if (branch.branchType === 'if') {
            const condition = conditionGroupsToJinja2(branch.conditionGroups, branch.groupOperator);
            result += indent + `{% if ${condition} %}\n`;
            result += blocksToJinja2(branch.children, indentLevel);
          } else if (branch.branchType === 'elif') {
            const condition = conditionGroupsToJinja2(branch.conditionGroups, branch.groupOperator);
            result += indent + `{% elif ${condition} %}\n`;
            result += blocksToJinja2(branch.children, indentLevel);
          } else if (branch.branchType === 'else') {
            result += indent + `{% else %}\n`;
            result += blocksToJinja2(branch.children, indentLevel);
          }
        }

        result += indent + `{% endif %}\n`;
        break;
      }
    }
  }

  return result;
}

/**
 * Formats the Jinja2 template for better readability
 */
export function formatJinja2Template(template: string): string {
  // Remove excessive blank lines
  return template.replace(/\n\s*\n\s*\n/g, '\n\n').trim();
}

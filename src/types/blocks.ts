// Operator types for conditions
export type ComparisonOperator = '==' | '!=' | '>' | '<' | '>=' | '<=' | 'in' | 'not in' | 'contains' | 'not contains';

// Logical operators for combining conditions
export type LogicalOperator = 'AND' | 'OR';

// Condition for a single comparison
export interface Condition {
  id: string;
  leftOperand: string; // variable name
  operator: ComparisonOperator;
  rightOperand: string; // value or variable name
}

// Group of conditions combined with AND/OR
export interface ConditionGroup {
  id: string;
  operator: LogicalOperator;
  conditions: Condition[];
}

// Base block interface
export interface BaseBlock {
  id: string;
  type: string;
  parentId: string | null;
}

// Text block - simple text content
export interface TextBlock extends BaseBlock {
  type: 'text';
  content: string;
}

// Variable block - represents {{ variable }}
export interface VariableBlock extends BaseBlock {
  type: 'variable';
  variableName: string;
}

// Conditional block - if/elif/else
export interface ConditionalBlock extends BaseBlock {
  type: 'conditional';
  branches: ConditionalBranch[];
}

// A single branch in a conditional (if, elif, or else)
export interface ConditionalBranch {
  id: string;
  branchType: 'if' | 'elif' | 'else';
  conditionGroups: ConditionGroup[]; // empty for 'else'
  groupOperator: LogicalOperator; // how to combine multiple groups (AND/OR)
  children: Block[]; // nested blocks inside this branch
}

// Union type for all block types
export type Block = TextBlock | VariableBlock | ConditionalBlock;

// Variable definition
export interface Variable {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description?: string;
}

// Editor state
export interface EditorState {
  blocks: Block[];
  variables: Variable[];
  sampleData: Record<string, unknown>;
  selectedBlockId: string | null;
}

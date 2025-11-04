// Jinja2 custom theme for VSCode-style highlighting
import { HighlightStyle, syntaxHighlighting, StreamLanguage } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import { jinja2 } from '@codemirror/legacy-modes/mode/jinja2';

// Create Jinja2 language support using legacy mode
export const jinja2Language = StreamLanguage.define(jinja2);

// Define Jinja2/HTML syntax highlighting (VSCode Better Jinja style)
export const jinja2Highlighting = syntaxHighlighting(
  HighlightStyle.define([
    // Jinja2 specific
    { tag: t.keyword, color: '#af00db', fontWeight: 'bold' }, // Purple for if, for, etc.
    { tag: t.variableName, color: '#e36209' }, // Orange for variables
    { tag: t.string, color: '#22863a' }, // Green for strings
    { tag: t.number, color: '#005cc5' }, // Blue for numbers
    { tag: t.bool, color: '#005cc5' }, // Blue for true/false
    { tag: t.operator, color: '#d73a49' }, // Red for operators
    { tag: t.comment, color: '#6a737d', fontStyle: 'italic' }, // Gray for comments

    // HTML
    { tag: t.tagName, color: '#22863a' }, // Green for HTML tags
    { tag: t.attributeName, color: '#6f42c1' }, // Purple for attributes
    { tag: t.attributeValue, color: '#032f62' }, // Dark blue for attribute values

    // Punctuation
    { tag: t.brace, color: '#24292e' }, // Dark for braces
    { tag: t.bracket, color: '#24292e' }, // Dark for brackets
    { tag: t.punctuation, color: '#24292e' }, // Dark for punctuation
  ])
);

// Custom theme for Jinja2 (VSCode-style colors)
export const jinja2Theme = {
  '&': {
    color: '#24292e',
    backgroundColor: '#ffffff',
  },
  '.cm-content': {
    caretColor: '#24292e',
  },
  '&.cm-focused .cm-cursor': {
    borderLeftColor: '#24292e',
  },
  '&.cm-focused .cm-selectionBackground, ::selection': {
    backgroundColor: '#b3d4fc',
  },
  '.cm-activeLine': {
    backgroundColor: '#f6f8fa',
  },
  '.cm-selectionMatch': {
    backgroundColor: '#e8f2ff',
  },
  '.cm-searchMatch': {
    backgroundColor: '#ffdf5d',
    outline: '1px solid #ffd33d',
  },
  '.cm-searchMatch.cm-searchMatch-selected': {
    backgroundColor: '#ffa22b',
  },
};

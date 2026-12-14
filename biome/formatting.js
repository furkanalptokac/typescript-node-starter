import { ast, defineRule, registerDiagnostic } from '@biomejs/runtime/plugin';

// Report common formatter differences while typing, before format-on-save runs.
export const spacingAndQuotes = defineRule({
  query: ast('JS_MODULE', 'JS_SCRIPT'),
  run: checkTokens,
});

export const requireSemicolons = defineRule({
  query: ast(
    'JS_DIRECTIVE',
    'JS_IMPORT',
    'JS_EXPORT_DEFAULT_EXPRESSION_CLAUSE',
    'JS_EXPORT_NAMED_CLAUSE',
    'JS_EXPORT_FROM_CLAUSE',
    'JS_EXPORT_NAMED_FROM_CLAUSE',
    'JS_VARIABLE_DECLARATION_CLAUSE',
    'JS_VARIABLE_STATEMENT',
    'JS_EXPRESSION_STATEMENT',
    'JS_RETURN_STATEMENT',
    'JS_THROW_STATEMENT',
    'JS_BREAK_STATEMENT',
    'JS_CONTINUE_STATEMENT',
    'JS_DO_WHILE_STATEMENT',
    'TS_TYPE_ALIAS_DECLARATION'
  ),
  run(node) {
    if (!node.token('semicolonToken')) {
      registerDiagnostic(node, 'error', 'Missing semicolon.');
    }
  },
});

function checkTokens(node) {
  for (const child of node.childrenWithTokens()) {
    if (child.childrenWithTokens) {
      checkTokens(child);
      continue;
    }
    checkBlankLines(child);
    // Let the formatter choose the delimiter when apostrophes need escaping.
    if (
      child.kind === 'JS_STRING_LITERAL' &&
      child.text.startsWith('"') &&
      !child.text.includes("'")
    ) {
      registerDiagnostic(child, 'error', 'Use single quotes.');
    }
  }
}

function checkBlankLines(token) {
  // Newlines belong to the following token. Only one may end the file.
  const trivia = token.leadingTrivia();
  let limit = token.kind === 'EOF' ? 1 : 2;
  let breaks = 0;
  for (let i = trivia.length - 1; i >= 0; i--) {
    const part = trivia[i];
    if (part.kind === 'whitespace') continue;
    if (part.kind !== 'newline') {
      limit = 2;
      breaks = 0;
    } else if (++breaks === limit + 1) {
      const blank = trivia[i + 1];
      registerDiagnostic(blank, 'error', 'Remove extra blank lines.');
    }
  }
}

import { scanMarkdownMath, type ProtectMathOptions } from './protectMath';

function toPreviewMath(content: string): string {
  if (content.startsWith('\\[') && content.endsWith('\\]')) {
    return `$$\n${content.slice(2, -2).trim()}\n$$`;
  }
  if (content.startsWith('\\(') && content.endsWith('\\)')) {
    return `$${content.slice(2, -2).trim()}$`;
  }
  return content;
}

/**
 * Collect math formulas for the math-only preview.
 * `\[...\]` and `\(...\)` are rewritten to `$$...$$` and `$...$`.
 */
export function extractMathFormulas(
  markdown: string,
  options?: ProtectMathOptions,
): string[] {
  return scanMarkdownMath(markdown, options)
    .filter((token) => token.kind === 'math')
    .map((token) => toPreviewMath(token.value));
}

/**
 * Collect math formulas for the math-only preview.
 * `\[...\]` and `\(...\)` are rewritten to `$$...$$` and `$...$`.
 */
export function extractMathOnly(
  markdown: string,
  options?: ProtectMathOptions,
): string {
  return extractMathFormulas(markdown, options).join('\n\n');
}

export type ProtectMathOptions = {
  inlineDollar?: boolean;
};

export type ProtectedMath = {
  text: string;
  restore: (output: string) => string;
};

function isWhitespace(char: string | undefined): boolean {
  return char === ' ' || char === '\t' || char === '\n' || char === '\r';
}

function isEscapedDollar(source: string, index: number): boolean {
  return index > 0 && source[index - 1] === '\\';
}

const NONCE_ATTEMPTS = 8;

function createNonce(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  );
}

function createUniqueNonce(source: string): string {
  for (let attempt = 0; attempt < NONCE_ATTEMPTS; attempt++) {
    const nonce = createNonce();
    if (!source.includes(`md2wp-math-${nonce}`)) {
      return nonce;
    }
  }
  throw new Error('Failed to allocate a unique math placeholder nonce');
}

function makePlaceholder(nonce: string, index: number): string {
  // Avoid `<...>` — CommonMark treats `<scheme:path>` as an autolink.
  return `@@md2wp-math-${nonce}-${index}@@`;
}

function isLineStart(source: string, index: number): boolean {
  return index === 0 || source[index - 1] === '\n';
}

/** Opening fence at index, or null. Marker is the backtick run (3+). */
function matchFenceOpen(
  source: string,
  index: number,
): { marker: string; contentStart: number } | null {
  if (!isLineStart(source, index)) {
    return null;
  }

  let i = index;
  let indent = 0;
  while (indent < 3 && source[i] === ' ') {
    indent += 1;
    i += 1;
  }

  if (source[i] !== '`') {
    return null;
  }

  let ticks = 0;
  while (source[i + ticks] === '`') {
    ticks += 1;
  }
  if (ticks < 3) {
    return null;
  }

  const lineEnd = source.indexOf('\n', i + ticks);
  if (lineEnd === -1) {
    return { marker: source.slice(i, i + ticks), contentStart: source.length };
  }

  return {
    marker: source.slice(i, i + ticks),
    contentStart: lineEnd + 1,
  };
}

/** Index just past the closing fence, or source.length if unclosed. */
function findFenceClose(
  source: string,
  contentStart: number,
  marker: string,
): number {
  let i = contentStart;
  while (i < source.length) {
    const lineStart = i;
    let j = lineStart;
    let indent = 0;
    while (indent < 3 && source[j] === ' ') {
      indent += 1;
      j += 1;
    }

    let ticks = 0;
    while (source[j + ticks] === '`') {
      ticks += 1;
    }

    if (ticks >= marker.length) {
      let k = j + ticks;
      while (source[k] === ' ' || source[k] === '\t') {
        k += 1;
      }
      if (k === source.length || source[k] === '\n') {
        return k === source.length ? k : k + 1;
      }
    }

    const nextNewline = source.indexOf('\n', lineStart);
    if (nextNewline === -1) {
      return source.length;
    }
    i = nextNewline + 1;
  }
  return source.length;
}

type MathMatch = { end: number; content: string };

function matchDollarDollar(source: string, index: number): MathMatch | null {
  if (!source.startsWith('$$', index)) {
    return null;
  }
  const close = source.indexOf('$$', index + 2);
  if (close === -1) {
    return null;
  }
  const end = close + 2;
  return { end, content: source.slice(index, end) };
}

function matchLatexDelimiters(
  source: string,
  index: number,
  open: string,
  close: string,
): MathMatch | null {
  if (!source.startsWith(open, index)) {
    return null;
  }
  const closeAt = source.indexOf(close, index + open.length);
  if (closeAt === -1) {
    return null;
  }
  const end = closeAt + close.length;
  return { end, content: source.slice(index, end) };
}

/** Opt-in inline `$...$` with heuristics to reduce currency-like false positives. */
function matchInlineDollar(source: string, index: number): MathMatch | null {
  if (source[index] !== '$' || source[index + 1] === '$') {
    return null;
  }
  if (isEscapedDollar(source, index)) {
    return null;
  }

  const contentStart = index + 1;
  if (isWhitespace(source[contentStart])) {
    return null;
  }

  for (let i = contentStart; i < source.length; i++) {
    const char = source[i];
    if (char === '\n' || char === '\r') {
      return null;
    }
    if (char !== '$') {
      continue;
    }
    if (source[i + 1] === '$') {
      // Part of `$$` — not a valid inline close.
      return null;
    }
    if (isEscapedDollar(source, i)) {
      continue;
    }
    if (i === contentStart || isWhitespace(source[i - 1])) {
      return null;
    }
    const end = i + 1;
    return { end, content: source.slice(index, end) };
  }

  return null;
}

function matchMathAt(
  source: string,
  index: number,
  inlineDollar: boolean,
): MathMatch | null {
  return (
    matchDollarDollar(source, index) ??
    matchLatexDelimiters(source, index, '\\[', '\\]') ??
    matchLatexDelimiters(source, index, '\\(', '\\)') ??
    (inlineDollar ? matchInlineDollar(source, index) : null)
  );
}

function restoreMath(
  output: string,
  nonce: string,
  segments: readonly string[],
): string {
  let restored = output;
  for (let index = 0; index < segments.length; index++) {
    restored = restored.replaceAll(
      makePlaceholder(nonce, index),
      () => segments[index],
    );
  }
  return restored;
}

export type MarkdownMathToken =
  | { kind: 'text'; value: string }
  | { kind: 'fence'; value: string }
  | { kind: 'math'; value: string };

/**
 * Split markdown into text, fence, and math tokens.
 * Code fences are kept intact. Inline `$...$` is math only when
 * `options.inlineDollar` is true.
 */
export function scanMarkdownMath(
  markdown: string,
  options?: ProtectMathOptions,
): MarkdownMathToken[] {
  const inlineDollar = options?.inlineDollar === true;
  const tokens: MarkdownMathToken[] = [];
  let i = 0;
  let textStart = 0;

  const pushText = (end: number) => {
    if (end > textStart) {
      tokens.push({ kind: 'text', value: markdown.slice(textStart, end) });
    }
  };

  while (i < markdown.length) {
    const fence = matchFenceOpen(markdown, i);
    if (fence) {
      pushText(i);
      const fenceEnd = findFenceClose(
        markdown,
        fence.contentStart,
        fence.marker,
      );
      tokens.push({ kind: 'fence', value: markdown.slice(i, fenceEnd) });
      i = fenceEnd;
      textStart = i;
      continue;
    }

    const math = matchMathAt(markdown, i, inlineDollar);
    if (math) {
      pushText(i);
      tokens.push({ kind: 'math', value: math.content });
      i = math.end;
      textStart = i;
      continue;
    }

    i += 1;
  }

  pushText(markdown.length);
  return tokens;
}

/**
 * Replace MathJax regions with placeholders so markdown-it will not escape them.
 * Code fences are left untouched (math inside fences is not protected as math).
 * Inline `$...$` is protected only when `options.inlineDollar` is true.
 */
export function protectMath(
  markdown: string,
  options?: ProtectMathOptions,
): ProtectedMath {
  const nonce = createUniqueNonce(markdown);
  const segments: string[] = [];
  let text = '';

  for (const token of scanMarkdownMath(markdown, options)) {
    if (token.kind === 'math') {
      text += makePlaceholder(nonce, segments.length);
      segments.push(token.value);
      continue;
    }
    text += token.value;
  }

  return {
    text,
    restore: (output) => restoreMath(output, nonce, segments),
  };
}

import MarkdownIt from 'markdown-it';
import { protectMath } from './protectMath';

export type ConvertResult = {
  title: string;
  bodyHtml: string;
};

export type ConvertOptions = {
  inlineDollarMath?: boolean;
  tableBlackborder?: boolean;
};

type MarkdownParser = InstanceType<typeof MarkdownIt>;
type MarkdownToken = ReturnType<MarkdownParser['parse']>[number];

function padUnits(count: number): string {
  return '  '.repeat(count);
}

function indentLevel(level: number): number {
  // markdown-it の token.level は、通常 ul/ol が偶数、li が奇数。
  // return Math.ceil(level / 2);
  return level;
}

function createMarkdownIt(): MarkdownParser {
  const md = new MarkdownIt({
    html: false,
    linkify: false,
    breaks: false,
  });

  md.renderer.rules.paragraph_open = () => '';
  md.renderer.rules.paragraph_close = (tokens, idx) => {
    const level = tokens[idx].level;
    return tokens[idx].hidden ? '' : level > 0 ? '\n' : '\n\n';
  };
  // md.renderer.rules.softbreak = () => '\n';
  // md.renderer.rules.hardbreak = () => '\n';
  // 2 個目以降の h2 の直前に区切り線を入れる。
  md.renderer.rules.heading_open = (tokens, idx) => {
    const token = tokens[idx];
    if (token.tag !== 'h2') {
      return `<${token.tag}>`;
    }
    let h2Count = 0;
    for (let i = 0; i <= idx; i++) {
      if (tokens[i].type === 'heading_open' && tokens[i].tag === 'h2') {
        h2Count += 1;
      }
    }
    return h2Count >= 2 ? '<hr />\n<h2>' : '<h2>';
  };
  md.renderer.rules.heading_close = (tokens, idx) =>
    `</${tokens[idx].tag}>\n\n`;
  md.renderer.rules.blockquote_close = (tokens, idx) =>
    tokens[idx].level > 0 ? '</blockquote>\n' : '</blockquote>\n\n';

  // 言語指定がない場合は javascript にフォールバックする。
  md.renderer.rules.fence = (tokens, idx) => {
    const token = tokens[idx];
    const lang = token.info.trim().split(/\s+/)[0] || 'javascript';
    return `[code lang="${lang}"]\n${token.content}[/code]\n\n`;
  };

  // CommonMark / markdown-it では、番号付きリスト (ordered list) の入れ子に
  // 必要なインデントが箇条書きより深く、浅いインデントだとネストとして
  // パースされないことがある。
  // https://talk.commonmark.org/t/nested-ordered-lists-indented-with-2-spaces-are-broken/2064
  md.renderer.rules.bullet_list_open = (tokens, idx) => {
    const level = tokens[idx].level;
    const prefix = level > 0 ? '\n' : '';
    return `${prefix}${padUnits(indentLevel(level))}<ul>\n`;
  };
  md.renderer.rules.bullet_list_close = (tokens, idx) => {
    const level = tokens[idx].level;
    const suffix = level > 0 ? '' : '\n\n';
    return `${padUnits(indentLevel(level))}</ul>${suffix}`;
  };
  md.renderer.rules.ordered_list_open = (tokens, idx) => {
    const level = tokens[idx].level;
    const prefix = level > 0 ? '\n' : '';
    return `${prefix}${padUnits(indentLevel(level))}<ol>\n`;
  };
  md.renderer.rules.ordered_list_close = (tokens, idx) => {
    const level = tokens[idx].level;
    const suffix = level > 0 ? '' : '\n\n';
    return `${padUnits(indentLevel(level))}</ol>${suffix}`;
  };
  md.renderer.rules.list_item_open = (tokens, idx) =>
    `${padUnits(indentLevel(tokens[idx].level))}<li>`;
  md.renderer.rules.list_item_close = () => {
    // li の閉じタグは省略する。
    // どうしても li の閉じタグを省略したくない場合は、
    // tokens を idx から逆方向にたどって、
    // <li> より先に </ul> または </ol> が見つかるかどうかを確認すればよい。
    return '\n';
  };

  return md;
}

function extractTitle(
  md: MarkdownParser,
  tokens: MarkdownToken[],
): { title: string; bodyTokens: MarkdownToken[] } {
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'heading_open' && token.tag === 'h1') {
      const inline = tokens[i + 1];
      const title = md.renderer.renderInlineAsText(
        inline?.children ?? [],
        md.options,
        {},
      );
      return {
        title,
        bodyTokens: [...tokens.slice(0, i), ...tokens.slice(i + 3)],
      };
    }
  }
  return { title: '', bodyTokens: tokens };
}

function normalizeBodyHtml(html: string): string {
  // 最終出力の HTML を整形する。
  // 必要かどうかは不明。
  return html
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+/, '')
    .replace(/\n+$/, '\n');
}

const md = createMarkdownIt();

export function convertMarkdown(
  markdown: string,
  options?: ConvertOptions,
): ConvertResult {
  if (markdown === '') {
    return { title: '', bodyHtml: '' };
  }

  const protectedMath = protectMath(markdown, {
    inlineDollar: options?.inlineDollarMath === true,
  });
  const tokens = md.parse(protectedMath.text, {});
  const { title, bodyTokens } = extractTitle(md, tokens);
  let bodyHtml = protectedMath.restore(
    normalizeBodyHtml(md.renderer.render(bodyTokens, md.options, {})),
  );
  if (options?.tableBlackborder === true) {
    bodyHtml = bodyHtml.replaceAll('<table>', '<table class="blackborder">');
  }

  return { title, bodyHtml };
}

export function composeWordpressHtml(
  cssPrefix: string,
  bodyHtml: string,
): string {
  if (cssPrefix === '') {
    return bodyHtml;
  }
  if (bodyHtml === '') {
    return cssPrefix;
  }
  return `${cssPrefix}\n\n${bodyHtml}`;
}

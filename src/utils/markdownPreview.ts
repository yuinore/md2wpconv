import { AllPackages } from 'mathjax-full/js/input/tex/AllPackages.js';
import rehypeMathjax from 'rehype-mathjax';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';

export type MarkdownPreviewOptions = {
  inlineDollarMath?: boolean;
};

const previewSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [['className', /^language-./, 'math-inline', 'math-display']],
  },
};

const DISABLED_TEX_PACKAGES = new Set([
  'html',
  'newcommand',
  'unicode',
  'bbox',
]);

const PREVIEW_TEX_PACKAGES = AllPackages.filter(
  (name) => !DISABLED_TEX_PACKAGES.has(name),
);

export async function renderMarkdownPreview(
  markdown: string,
  options?: MarkdownPreviewOptions,
): Promise<string> {
  if (markdown === '') {
    return '';
  }

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath, {
      singleDollarTextMath: options?.inlineDollarMath === true,
    })
    .use(remarkRehype)
    .use(rehypeSanitize, previewSchema)
    .use(rehypeMathjax, {
      tex: {
        packages: PREVIEW_TEX_PACKAGES,
      },
    })
    .use(rehypeStringify)
    .process(markdown);

  return String(file);
}

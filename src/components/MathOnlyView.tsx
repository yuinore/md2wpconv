import { useMemo } from 'react';
import { MarkdownPreviewView } from './MarkdownPreviewView';
import { extractMathOnly } from '../utils/extractMathOnly';

type MathOnlyViewProps = {
  markdown: string;
  inlineDollarMath: boolean;
  title: string;
};

export function MathOnlyView({
  markdown,
  inlineDollarMath,
  title,
}: MathOnlyViewProps) {
  const mathMarkdown = useMemo(
    () =>
      extractMathOnly(markdown, {
        inlineDollar: inlineDollarMath,
      }),
    [markdown, inlineDollarMath],
  );

  return (
    <MarkdownPreviewView
      markdown={mathMarkdown}
      inlineDollarMath
      title={title}
    />
  );
}

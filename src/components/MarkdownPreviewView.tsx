import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { HtmlPreviewFrame } from './HtmlPreviewFrame';
import { buildPreviewSrcDoc } from '../utils/buildPreviewSrcDoc';
import { renderMarkdownPreview } from '../utils/markdownPreview';

type MarkdownPreviewViewProps = {
  markdown: string;
  inlineDollarMath: boolean;
  title: string;
};

export function MarkdownPreviewView({
  markdown,
  inlineDollarMath,
  title,
}: MarkdownPreviewViewProps) {
  const [srcDoc, setSrcDoc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const previewHtml = await renderMarkdownPreview(markdown, {
        inlineDollarMath,
      });
      const nextSrcDoc = buildPreviewSrcDoc(previewHtml);
      if (!cancelled) {
        setSrcDoc(nextSrcDoc);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [markdown, inlineDollarMath]);

  if (srcDoc === null) {
    return (
      <Box
        sx={{
          display: 'block',
          width: '100%',
          height: 833,
          border: '1px solid',
          borderColor: 'rgba(0, 0, 0, 0.23)',
          borderRadius: 1,
          backgroundColor: '#F8F8F8',
          boxSizing: 'border-box',
        }}
      />
    );
  }

  return <HtmlPreviewFrame srcDoc={srcDoc} title={title} />;
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button } from '@mui/material';
import { extractMathFormulas } from '../utils/extractMathOnly';
import { renderMarkdownPreview } from '../utils/markdownPreview';
import { buildMathPngFilename } from '../utils/mathPngFilename';
import {
  extractSanitizedMathSvg,
  mathJaxSvgCss,
  svgElementToPngBlob,
} from '../utils/mathSvgToPng';

const mathOnlyPanelSx = {
  display: 'block',
  width: '100%',
  height: 833,
  border: '1px solid',
  borderColor: 'rgba(0, 0, 0, 0.23)',
  borderRadius: 1,
  backgroundColor: '#F8F8F8',
  color: '#111',
  boxSizing: 'border-box' as const,
  overflow: 'auto',
  p: 1.5,
  fontFamily: '"Noto Sans JP", sans-serif',
  fontSize: '0.875rem',
  lineHeight: 1.6,
};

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
  const { t } = useTranslation();
  const formulas = useMemo(
    () =>
      extractMathFormulas(markdown, {
        inlineDollar: inlineDollarMath,
      }),
    [markdown, inlineDollarMath],
  );

  return (
    <Box aria-label={title} sx={mathOnlyPanelSx}>
      {formulas.length === 0 ? (
        t('editor.noMathFormulas')
      ) : (
        <>
          <style>{mathJaxSvgCss()}</style>
          {formulas.map((formula, index) => (
            <MathFormulaBlock
              key={`${index}-${formula}`}
              formula={formula}
              index={index + 1}
            />
          ))}
        </>
      )}
    </Box>
  );
}

type MathFormulaBlockProps = {
  formula: string;
  index: number;
};

function MathFormulaBlock({ formula, index }: MathFormulaBlockProps) {
  const { t } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const previewHtml = await renderMarkdownPreview(formula, {
        inlineDollarMath: true,
      });
      if (cancelled) {
        return;
      }

      const host = hostRef.current;
      const svg = extractSanitizedMathSvg(previewHtml);
      if (host === null) {
        return;
      }

      host.replaceChildren();
      if (svg !== null) {
        host.append(svg);
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [formula]);

  const handleSave = async () => {
    const svg = hostRef.current?.querySelector('svg');
    if (!(svg instanceof SVGSVGElement) || saving) {
      return;
    }

    setSaving(true);
    try {
      const blob = await svgElementToPngBlob(svg);
      downloadPngBlob(blob, buildMathPngFilename(index, formula));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ mb: 2 }}>
      <Box>{index}.</Box>
      <Box ref={hostRef} sx={{ overflow: 'auto' }} />
      <Button
        variant="outlined"
        size="small"
        onClick={() => {
          void handleSave();
        }}
        disabled={!ready || saving}
        sx={{ mt: 1 }}
      >
        {t('editor.saveMathPng')}
      </Button>
    </Box>
  );
}

function downloadPngBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

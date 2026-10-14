import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, TextField, Typography } from '@mui/material';
import { LanguageSelector } from './LanguageSelector';
import { INITIAL_CSS } from '../constants/initialCss';
import {
  composeWordpressHtml,
  convertMarkdown,
} from '../utils/convertMarkdown';
import {
  loadCssPrefix,
  loadMarkdown,
  saveCssPrefix,
  saveMarkdown,
} from '../utils/storage';

export function ConverterPage() {
  const { t } = useTranslation();
  const [markdown, setMarkdown] = useState(() => loadMarkdown(''));
  const [cssPrefix, setCssPrefix] = useState(() => loadCssPrefix(INITIAL_CSS));

  const { title, wordpressHtml } = useMemo(() => {
    if (markdown === '') {
      return { title: '', wordpressHtml: '' };
    }
    const { title: convertedTitle, bodyHtml } = convertMarkdown(markdown);
    return {
      title: convertedTitle,
      wordpressHtml: composeWordpressHtml(cssPrefix, bodyHtml),
    };
  }, [markdown, cssPrefix]);

  const handleMarkdownChange = (value: string) => {
    setMarkdown(value);
    saveMarkdown(value);
  };

  const handleCssPrefixChange = (value: string) => {
    setCssPrefix(value);
    saveCssPrefix(value);
  };

  const handleResetCssPrefix = () => {
    if (window.confirm(t('editor.resetConfirm'))) {
      handleCssPrefixChange(INITIAL_CSS);
    }
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateRows: 'auto 1fr auto',
        gap: 2,
        minHeight: '100vh',
        p: 2,
        boxSizing: 'border-box',
      }}
    >
      <Box
        component="header"
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Typography variant="h5" component="h1">
          {t('app.title')}
        </Typography>
        <LanguageSelector />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 2,
          minHeight: 0,
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateRows: 'auto 1fr',
            gap: 1,
            minHeight: 280,
          }}
        >
          <Typography variant="subtitle2">{t('editor.markdown')}</Typography>
          <TextField
            multiline
            fullWidth
            value={markdown}
            onChange={(e) => handleMarkdownChange(e.target.value)}
            slotProps={{
              input: {
                sx: {
                  height: '100%',
                  alignItems: 'stretch',
                  fontFamily: 'ui-monospace, Consolas, monospace',
                  fontSize: '0.875rem',
                },
              },
            }}
            sx={{
              height: '100%',
              '& .MuiInputBase-root': { height: '100%' },
              '& textarea': { height: '100% !important', overflow: 'auto' },
            }}
          />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateRows: 'auto auto auto 1fr',
            gap: 1,
            minHeight: 280,
          }}
        >
          <Typography variant="subtitle2">{t('editor.title')}</Typography>
          <TextField
            fullWidth
            value={title}
            slotProps={{ input: { readOnly: true } }}
          />
          <Typography variant="subtitle2">{t('editor.html')}</Typography>
          <TextField
            multiline
            fullWidth
            value={wordpressHtml}
            slotProps={{
              input: {
                readOnly: true,
                sx: {
                  height: '100%',
                  alignItems: 'stretch',
                  fontFamily: 'ui-monospace, Consolas, monospace',
                  fontSize: '0.875rem',
                },
              },
            }}
            sx={{
              height: '100%',
              '& .MuiInputBase-root': { height: '100%' },
              '& textarea': { height: '100% !important', overflow: 'auto' },
            }}
          />
        </Box>
      </Box>

      <Box
        component="section"
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gridTemplateRows: 'auto 1fr',
          gap: 1,
          alignItems: 'start',
        }}
      >
        <Typography variant="subtitle2" sx={{ gridColumn: '1 / -1' }}>
          {t('editor.cssPrefix')}
        </Typography>
        <TextField
          multiline
          fullWidth
          minRows={6}
          maxRows={12}
          value={cssPrefix}
          onChange={(e) => handleCssPrefixChange(e.target.value)}
          slotProps={{
            input: {
              sx: {
                fontFamily: 'ui-monospace, Consolas, monospace',
                fontSize: '0.875rem',
              },
            },
          }}
        />
        <Button variant="outlined" onClick={handleResetCssPrefix}>
          {t('editor.reset')}
        </Button>
      </Box>
    </Box>
  );
}

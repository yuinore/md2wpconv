import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  FormControlLabel,
  Link,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { HowToUseButton } from './HowToUseButton';
import { HtmlOutputView } from './HtmlOutputView';
import { LanguageSelector } from './LanguageSelector';
import { MarkdownPreviewView } from './MarkdownPreviewView';
import { MathOnlyView } from './MathOnlyView';
import { OutputViewToggle, type OutputView } from './OutputViewToggle';
import { INITIAL_CSS, INITIAL_CSS_VERSION } from '../constants/initialCss';
import { SAMPLE_MARKDOWN } from '../constants/sampleMarkdown';
import {
  composeWordpressHtml,
  convertMarkdown,
} from '../utils/convertMarkdown';
import {
  loadCssPrefix,
  loadCssPrefixEnabled,
  loadInlineDollarMath,
  loadMarkdown,
  loadTableBlackborder,
  prepareCssPrefixVersion,
  saveCssPrefix,
  saveCssPrefixEnabled,
  saveCssPrefixVersion,
  saveInlineDollarMath,
  saveMarkdown,
  saveTableBlackborder,
} from '../utils/storage';

export function ConverterPage() {
  const { t } = useTranslation();
  const [markdown, setMarkdown] = useState(() => loadMarkdown(''));
  const [cssPrefix, setCssPrefix] = useState(() => loadCssPrefix(INITIAL_CSS));
  const [cssPrefixEnabled, setCssPrefixEnabled] = useState(() =>
    loadCssPrefixEnabled(false),
  );
  const [cssPrefixUpdateAvailable, setCssPrefixUpdateAvailable] = useState(() =>
    prepareCssPrefixVersion(INITIAL_CSS_VERSION),
  );
  const [inlineDollarMath, setInlineDollarMath] = useState(() =>
    loadInlineDollarMath(false),
  );
  const [tableBlackborder, setTableBlackborder] = useState(() =>
    loadTableBlackborder(false),
  );
  const [outputView, setOutputView] = useState<OutputView>('html');

  const { title, wordpressHtml } = useMemo(() => {
    if (markdown === '') {
      return { title: '', wordpressHtml: '' };
    }
    const { title: convertedTitle, bodyHtml } = convertMarkdown(markdown, {
      inlineDollarMath,
      tableBlackborder,
    });
    return {
      title: convertedTitle,
      wordpressHtml: composeWordpressHtml(
        cssPrefixEnabled ? cssPrefix : '',
        bodyHtml,
      ),
    };
  }, [
    markdown,
    cssPrefix,
    cssPrefixEnabled,
    inlineDollarMath,
    tableBlackborder,
  ]);

  const handleMarkdownChange = (value: string) => {
    setMarkdown(value);
    saveMarkdown(value);
  };

  const handleCssPrefixChange = (value: string) => {
    setCssPrefix(value);
    saveCssPrefix(value);
  };

  const handleCssPrefixEnabledChange = (enabled: boolean) => {
    setCssPrefixEnabled(enabled);
    saveCssPrefixEnabled(enabled);
  };

  const handleInlineDollarMathChange = (enabled: boolean) => {
    setInlineDollarMath(enabled);
    saveInlineDollarMath(enabled);
  };

  const handleTableBlackborderChange = (enabled: boolean) => {
    setTableBlackborder(enabled);
    saveTableBlackborder(enabled);
  };

  const handleResetCssPrefix = () => {
    if (window.confirm(t('editor.resetConfirm'))) {
      handleCssPrefixChange(INITIAL_CSS);
      saveCssPrefixVersion(INITIAL_CSS_VERSION);
      setCssPrefixUpdateAvailable(false);
    }
  };

  const handleInsertSample = () => {
    if (window.confirm(t('editor.insertSampleConfirm'))) {
      handleMarkdownChange(SAMPLE_MARKDOWN);
    }
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateRows: 'auto auto auto auto',
        gap: 2,
        px: 6,
        py: 4,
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
        <Box>
          <Typography variant="h5" component="h1">
            {t('app.title')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('app.subtitle')}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'grid',
            gridAutoFlow: 'column',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <HowToUseButton />
          <LanguageSelector />
        </Box>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gridTemplateRows: { md: 'auto auto' },
          gridAutoFlow: { xs: 'row', md: 'column' },
          alignContent: 'start',
          alignItems: 'start',
          gap: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'stretch',
            alignSelf: 'end',
            gap: 1,
          }}
        >
          <Button variant="outlined" onClick={handleInsertSample}>
            {t('editor.insertSample')}
          </Button>
          <OutputViewToggle value={outputView} onChange={setOutputView} />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateRows: 'auto auto',
            alignContent: 'start',
            gap: 1,
            width: '100%',
          }}
        >
          <Typography variant="subtitle2">{t('editor.markdown')}</Typography>
          <TextField
            multiline
            fullWidth
            rows={40}
            value={markdown}
            onChange={(e) => handleMarkdownChange(e.target.value)}
            slotProps={{
              input: {
                sx: {
                  fontFamily: '"Noto Sans JP", sans-serif',
                  fontSize: '0.875rem',
                  backgroundColor: '#F8F8F8',
                },
              },
            }}
          />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateRows: 'auto auto',
            alignContent: 'start',
            gap: 1,
            width: '100%',
          }}
        >
          <Typography variant="subtitle2">{t('editor.title')}</Typography>
          <TextField
            fullWidth
            value={title}
            slotProps={{
              input: {
                readOnly: true,
                sx: { backgroundColor: '#F8F8F8' },
              },
            }}
          />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateRows: 'auto auto',
            alignContent: 'start',
            gap: 1,
            width: '100%',
          }}
        >
          <Typography variant="subtitle2">
            {outputView === 'preview'
              ? t('editor.markdownPreview')
              : outputView === 'math'
                ? t('editor.formulasPreview')
                : t('editor.html')}
          </Typography>
          {outputView === 'preview' ? (
            <MarkdownPreviewView
              markdown={markdown}
              inlineDollarMath={inlineDollarMath}
              title={t('editor.previewFrameTitle')}
            />
          ) : outputView === 'math' ? (
            <MathOnlyView
              markdown={markdown}
              inlineDollarMath={inlineDollarMath}
              title={t('editor.mathFrameTitle')}
            />
          ) : (
            <HtmlOutputView html={wordpressHtml} />
          )}
        </Box>
      </Box>

      <Box
        component="section"
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gridTemplateRows: 'auto auto auto auto 1fr',
          gap: 1,
          alignItems: 'start',
        }}
      >
        <FormControlLabel
          sx={{ gridColumn: '1 / -1', ml: 0 }}
          control={
            <Switch
              checked={inlineDollarMath}
              onChange={(e) => handleInlineDollarMathChange(e.target.checked)}
            />
          }
          label={t('editor.inlineDollarMath')}
        />
        <FormControlLabel
          sx={{ gridColumn: '1 / -1', ml: 0 }}
          control={
            <Switch
              checked={tableBlackborder}
              onChange={(e) => handleTableBlackborderChange(e.target.checked)}
            />
          }
          label={t('editor.tableBlackborder')}
        />
        <Box sx={{ gridColumn: '1 / -1' }}>
          <Typography variant="subtitle2">{t('editor.cssPrefix')}</Typography>
          {cssPrefixEnabled && cssPrefixUpdateAvailable ? (
            <Alert
              severity="info"
              icon={false}
              role="status"
              sx={{
                mt: 0.5,
                py: 0.25,
                px: 1,
                fontSize: '0.75rem',
                lineHeight: 1.5,
                '& .MuiAlert-message': {
                  padding: 0,
                },
              }}
            >
              {t('editor.cssPrefixUpdateAvailable')}
            </Alert>
          ) : null}
        </Box>
        <FormControlLabel
          sx={{ gridColumn: '1 / -1', ml: 0 }}
          control={
            <Switch
              checked={cssPrefixEnabled}
              onChange={(e) => handleCssPrefixEnabledChange(e.target.checked)}
            />
          }
          label={t('editor.cssPrefixEnabled')}
        />
        <TextField
          multiline
          fullWidth
          minRows={6}
          maxRows={12}
          value={cssPrefix}
          onChange={(e) => handleCssPrefixChange(e.target.value)}
          disabled={!cssPrefixEnabled}
          slotProps={{
            input: {
              sx: {
                fontFamily: '"Noto Sans JP", sans-serif',
                fontSize: '0.875rem',
                backgroundColor: '#F8F8F8',
              },
            },
          }}
        />
        <Button
          variant="outlined"
          onClick={handleResetCssPrefix}
          disabled={!cssPrefixEnabled}
        >
          {t('editor.reset')}
        </Button>
      </Box>

      <Box
        component="footer"
        sx={{
          mt: 2,
          pt: 3,
          borderTop: '1px solid',
          borderColor: 'divider',
          textAlign: 'center',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Directed & Built by yuinore / See GitHub →{' '}
          <Link
            href="https://github.com/yuinore/md2wpconv"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ textDecoration: 'none' }}
          >
            https://github.com/yuinore/md2wpconv
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}

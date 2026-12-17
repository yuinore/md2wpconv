import type { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import CodeIcon from '@mui/icons-material/Code';
import FunctionsIcon from '@mui/icons-material/Functions';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { ToggleButton, ToggleButtonGroup, Tooltip } from '@mui/material';

export type OutputView = 'html' | 'preview' | 'math';

type OutputViewToggleProps = {
  value: OutputView;
  onChange: (view: OutputView) => void;
};

export function OutputViewToggle({ value, onChange }: OutputViewToggleProps) {
  const { t } = useTranslation();

  const handleChange = (
    _event: MouseEvent<HTMLElement>,
    nextView: OutputView | null,
  ) => {
    if (nextView !== null) {
      onChange(nextView);
    }
  };

  return (
    <ToggleButtonGroup
      exclusive
      color="primary"
      value={value}
      onChange={handleChange}
      aria-label={t('editor.outputView')}
      sx={{
        alignSelf: 'stretch',
        '& .MuiToggleButton-root': {
          px: 1,
          py: 0,
        },
      }}
    >
      <Tooltip title={t('editor.showHtml')}>
        <ToggleButton value="html" aria-label={t('editor.showHtml')}>
          <CodeIcon />
        </ToggleButton>
      </Tooltip>
      <Tooltip title={t('editor.showPreview')}>
        <ToggleButton value="preview" aria-label={t('editor.showPreview')}>
          <VisibilityIcon />
        </ToggleButton>
      </Tooltip>
      <Tooltip title={t('editor.showMathOnly')}>
        <ToggleButton value="math" aria-label={t('editor.showMathOnly')}>
          <FunctionsIcon />
        </ToggleButton>
      </Tooltip>
    </ToggleButtonGroup>
  );
}

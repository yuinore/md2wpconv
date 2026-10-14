import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Link,
  Typography,
} from '@mui/material';

export function HowToUseButton() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <IconButton
        onClick={() => setOpen(true)}
        aria-label={t('howToUse.ariaLabel')}
      >
        <HelpOutlineIcon />
      </IconButton>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>{t('howToUse.title')}</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
            {t('howToUse.description')}
          </Typography>
          <Typography variant="body1" sx={{ mt: 2 }}>
            {t('howToUse.orderedListNote')}
          </Typography>
          <Link
            href={t('howToUse.orderedListUrl')}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ display: 'inline-block', mt: 0.5, wordBreak: 'break-all' }}
          >
            {t('howToUse.orderedListUrl')}
          </Link>
        </DialogContent>
      </Dialog>
    </>
  );
}

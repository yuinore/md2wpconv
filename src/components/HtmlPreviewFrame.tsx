import { Box } from '@mui/material';
import { PREVIEW_SANDBOX } from '../utils/previewSecurity';

type HtmlPreviewFrameProps = {
  srcDoc: string;
  title: string;
};

export function HtmlPreviewFrame({ srcDoc, title }: HtmlPreviewFrameProps) {
  return (
    <Box
      component="iframe"
      title={title}
      sandbox={PREVIEW_SANDBOX}
      srcDoc={srcDoc}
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

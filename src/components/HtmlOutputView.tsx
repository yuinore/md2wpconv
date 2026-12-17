import { TextField } from '@mui/material';

type HtmlOutputViewProps = {
  html: string;
};

export function HtmlOutputView({ html }: HtmlOutputViewProps) {
  return (
    <TextField
      multiline
      fullWidth
      rows={40}
      value={html}
      slotProps={{
        input: {
          readOnly: true,
          sx: {
            fontFamily: '"Noto Sans JP", sans-serif',
            fontSize: '0.875rem',
            backgroundColor: '#F8F8F8',
          },
        },
      }}
    />
  );
}

import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ConverterPage } from './components/ConverterPage';

const theme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: '#F0F4F8',
    },
    text: {
      primary: '#405060',
    },
  },
  typography: {
    fontFamily: '"Zen Kaku Gothic New", sans-serif',
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ConverterPage />
    </ThemeProvider>
  );
}

export default App;

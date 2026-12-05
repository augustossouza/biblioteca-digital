import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#244a73', dark: '#172b4d' },
    secondary: { main: '#c27b45' },
    background: { default: '#f5f7fa', paper: '#ffffff' },
    success: { main: '#26734d' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", Roboto, sans-serif',
    h4: { fontWeight: 750, letterSpacing: '-0.035em' },
    h5: { fontWeight: 700, letterSpacing: '-0.025em' },
    button: { textTransform: 'none', fontWeight: 650 },
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 9, minHeight: 40 } } },
    MuiCard: { styleOverrides: { root: { border: '1px solid #e8edf2' } } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 14 } } },
  },
});

export default theme;

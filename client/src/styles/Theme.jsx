// src/theme.js
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#276ca9', // albastru (exemplu)
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#539f51', // roz (exemplu)
    },
    background: {
      default: '#eff3e9',
    },
    text: {
      primary: '#1a1a1a',
      secondary: '#666666',
    },
    danger: {
      main: '#ff0021',
    },
  },
  typography: {
    fontFamily: '"Heebo", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
    },
    body1: {
      fontSize: '1rem',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none', // fără majuscule automate
          borderRadius: 8,
        },
      },
    },
  },
});

export default theme;

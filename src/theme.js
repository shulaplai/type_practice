import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#B5343A', // Chinese red
      light: '#D4686C',
      dark: '#8B1E23',
    },
    secondary: {
      main: '#C8922A', // Gold
      light: '#E0B95A',
      dark: '#9A6F1C',
    },
    background: {
      default: '#FFF8F0', // Warm cream
      paper: '#FFFFFF',
    },
    success: {
      main: '#2E7D32',
    },
    error: {
      main: '#C62828',
    },
  },
  typography: {
    fontFamily: [
      '"Noto Sans TC"',
      '"Microsoft JhengHei"',
      '"PingFang TC"',
      '"Heiti TC"',
      'sans-serif',
    ].join(','),
    h3: {
      fontFamily: '"Noto Serif TC", "PMingLiU", "MingLiU", serif',
      fontWeight: 600,
      fontSize: '2.5rem',
      letterSpacing: '0.3em',
    },
    h4: {
      fontFamily: '"Noto Serif TC", "PMingLiU", "MingLiU", serif',
      fontWeight: 500,
    },
    h5: {
      fontWeight: 500,
    },
    h6: {
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '1.1rem',
          padding: '10px 28px',
        },
        containedPrimary: {
          boxShadow: '0 2px 8px rgba(181, 52, 58, 0.25)',
          '&:hover': {
            boxShadow: '0 4px 16px rgba(181, 52, 58, 0.35)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
          transition: 'box-shadow 0.3s ease, transform 0.3s ease',
          '&:hover': {
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
            transform: 'translateY(-4px)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            fontSize: '1.3rem',
            fontFamily: '"Courier New", "SF Mono", monospace',
            letterSpacing: '0.05em',
          },
        },
      },
    },
  },
});

export default theme;

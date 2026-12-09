import { createTheme } from '@mui/material/styles';
export default createTheme({
  palette: {
    primary: { main: '#0f766e' }, secondary: { main: '#b45309' },
    background: { default: '#f3f5f4', paper: '#ffffff' }, text: { primary: '#14201f' },
  },
  shape: { borderRadius: 8 },
  typography: { fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif', button: { textTransform: 'none', fontWeight: 600 } },
  components: { MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: '1px solid #dfe5e3' } } } },
});

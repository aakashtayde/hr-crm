import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import { AuthProvider } from './AuthContext';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}><CssBaseline />
    <BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter>
  </ThemeProvider>
);

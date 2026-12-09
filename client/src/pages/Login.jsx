import { useState } from 'react';
import { Box, Paper, Typography, TextField, Button, Alert } from '@mui/material';
import { useAuth } from '../AuthContext';
import { errMsg } from '../api';

export default function Login() {
  const { login } = useAuth();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await login(f.email, f.password); } catch (x) { setErr(errMsg(x)); setBusy(false); }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper component="form" onSubmit={submit} sx={{ p: 4, width: '100%', maxWidth: 400 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>Sign in to HR CRM</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>Use the email and password HR gave you.</Typography>
        {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
        <TextField label="Email" type="email" fullWidth required autoFocus sx={{ mb: 2 }} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <TextField label="Password" type="password" fullWidth required sx={{ mb: 3 }} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <Button type="submit" variant="contained" size="large" fullWidth disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
      </Paper>
    </Box>
  );
}

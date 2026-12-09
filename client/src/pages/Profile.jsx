import { useEffect, useState } from 'react';
import { Paper, Typography, Grid, Alert, TextField, Button, Divider } from '@mui/material';
import api, { errMsg } from '../api';

const Row = ({ k, v }) => (<Grid item xs={12} sm={6}><Typography variant="caption" color="text.secondary">{k}</Typography><Typography>{v || '–'}</Typography></Grid>);

export default function Profile() {
  const [e, setE] = useState(null);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState(null);
  useEffect(() => { api.get('/employees/me').then((r) => setE(r.data)).catch(() => {}); }, []);

  const change = async (ev) => {
    ev.preventDefault();
    try { await api.post('/auth/change-password', pw); setMsg({ s: 'success', t: 'Password changed' }); setPw({ currentPassword: '', newPassword: '' }); }
    catch (x) { setMsg({ s: 'error', t: errMsg(x) }); }
  };

  return (
    <>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>My profile</Typography>
      <Paper sx={{ p: 3, mb: 3 }}>
        {!e ? <Typography color="text.secondary">No employee profile is linked to this account.</Typography> : (
          <Grid container spacing={2}>
            <Row k="Name" v={`${e.firstName} ${e.lastName}`} /><Row k="Employee ID" v={e.employeeId} />
            <Row k="Email" v={e.email} /><Row k="Phone" v={e.phone} />
            <Row k="Department" v={e.department?.name} /><Row k="Designation" v={e.designation?.title} />
            <Row k="Employment type" v={e.employmentType} /><Row k="Joined" v={e.dateOfJoining && new Date(e.dateOfJoining).toLocaleDateString()} />
          </Grid>
        )}
      </Paper>
      <Paper component="form" onSubmit={change} sx={{ p: 3, maxWidth: 420 }}>
        <Typography fontWeight={600} sx={{ mb: 2 }}>Change password</Typography>
        {msg && <Alert severity={msg.s} sx={{ mb: 2 }}>{msg.t}</Alert>}
        <TextField label="Current password" type="password" fullWidth required sx={{ mb: 2 }} value={pw.currentPassword} onChange={(x) => setPw({ ...pw, currentPassword: x.target.value })} />
        <TextField label="New password (8+ characters)" type="password" fullWidth required sx={{ mb: 2 }} value={pw.newPassword} onChange={(x) => setPw({ ...pw, newPassword: x.target.value })} />
        <Divider sx={{ mb: 2 }} /><Button type="submit" variant="contained">Change password</Button>
      </Paper>
    </>
  );
}

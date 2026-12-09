import { useEffect, useState, useCallback } from 'react';
import { Paper, Typography, Grid, TextField, Button, List, ListItem, ListItemText, IconButton, Alert, Box } from '@mui/material';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import api, { errMsg } from '../api';

function Block({ title, path, field, placeholder }) {
  const [items, setItems] = useState([]);
  const [val, setVal] = useState('');
  const [err, setErr] = useState('');
  const load = useCallback(() => api.get(`/org/${path}`).then((r) => setItems(r.data)), [path]);
  useEffect(() => { load(); }, [load]);

  const add = async (e) => {
    e.preventDefault(); setErr('');
    try { await api.post(`/org/${path}`, { [field]: val }); setVal(''); load(); } catch (x) { setErr(errMsg(x)); }
  };
  const del = async (id) => { setErr(''); try { await api.delete(`/org/${path}/${id}`); load(); } catch (x) { setErr(errMsg(x)); } };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography fontWeight={600} sx={{ mb: 2 }}>{title}</Typography>
      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
      <Box component="form" onSubmit={add} sx={{ display: 'flex', gap: 1, mb: 1 }}>
        <TextField size="small" fullWidth required placeholder={placeholder} value={val} onChange={(e) => setVal(e.target.value)} />
        <Button type="submit" variant="contained">Add</Button>
      </Box>
      <List dense>
        {items.map((i) => (
          <ListItem key={i._id} divider secondaryAction={<IconButton edge="end" aria-label="Delete" onClick={() => del(i._id)}><DeleteIcon fontSize="small" /></IconButton>}>
            <ListItemText primary={i[field]} />
          </ListItem>
        ))}
        {items.length === 0 && <Typography color="text.secondary" variant="body2" sx={{ py: 1 }}>Nothing added yet.</Typography>}
      </List>
    </Paper>
  );
}

export default function Organization() {
  return (
    <>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>Organization</Typography>
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}><Block title="Departments" path="departments" field="name" placeholder="New department name" /></Grid>
        <Grid item xs={12} md={6}><Block title="Designations" path="designations" field="title" placeholder="New designation title" /></Grid>
      </Grid>
    </>
  );
}

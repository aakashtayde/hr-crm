import { useEffect, useState, useCallback } from 'react';
import { Box, Paper, Typography, Button, TextField, MenuItem, Table, TableHead, TableBody, TableRow, TableCell, TablePagination, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Grid, Alert, TableContainer } from '@mui/material';
import EditIcon from '@mui/icons-material/EditOutlined';
import AddIcon from '@mui/icons-material/Add';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext';

const EMPTY = { firstName: '', lastName: '', email: '', phone: '', gender: '', dateOfJoining: '', department: '', designation: '', manager: '', employmentType: 'Full-time', workLocation: '', status: 'Active', role: 'Employee' };
const ROLES = ['Employee', 'DeptManager', 'HRManager', 'Recruiter'];
const color = { Active: 'success', 'On Notice': 'warning', Inactive: 'default' };

function EmployeeDialog({ open, onClose, editing, depts, desigs, onSaved }) {
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState('');
  const [temp, setTemp] = useState(null);
  const [managers, setManagers] = useState([]);

  useEffect(() => {
    if (!open) return;
    setErr(''); setTemp(null);
    setF(editing ? { ...EMPTY, ...editing, department: editing.department?._id || '', designation: editing.designation?._id || '', manager: editing.manager?._id || '', dateOfJoining: editing.dateOfJoining?.slice(0, 10) || '' } : EMPTY);
    api.get('/employees', { params: { limit: 100 } }).then((r) => setManagers(r.data.items)).catch(() => {});
  }, [open, editing]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async () => {
    setErr('');
    try {
      if (editing) { await api.put(`/employees/${editing._id}`, f); onSaved(); onClose(); }
      else { const { data } = await api.post('/employees', f); setTemp({ email: data.employee.email, pw: data.tempPassword }); onSaved(); }
    } catch (x) { setErr(errMsg(x)); }
  };

  if (temp) return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Employee added</DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 2 }}>Share these login details now. The password is shown only once.</Alert>
        <Typography>Email: <b>{temp.email}</b></Typography><Typography>Temporary password: <b>{temp.pw}</b></Typography>
      </DialogContent>
      <DialogActions><Button onClick={onClose} variant="contained">Done</Button></DialogActions>
    </Dialog>
  );

  const T = (k, label, props = {}) => (<Grid item xs={12} sm={6}><TextField fullWidth size="small" label={label} value={f[k]} onChange={set(k)} {...props} /></Grid>);
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{editing ? 'Edit employee' : 'Add employee'}</DialogTitle>
      <DialogContent>
        {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
        <Grid container spacing={2} sx={{ mt: 0 }}>
          {T('firstName', 'First name', { required: true })}{T('lastName', 'Last name', { required: true })}
          {T('email', 'Email', { required: true, type: 'email' })}{T('phone', 'Phone')}
          {T('gender', 'Gender', { select: true, children: ['Male', 'Female', 'Other'].map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>) })}
          {T('dateOfJoining', 'Date of joining', { type: 'date', InputLabelProps: { shrink: true } })}
          {T('department', 'Department', { select: true, children: depts.map((d) => <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>) })}
          {T('designation', 'Designation', { select: true, children: desigs.map((d) => <MenuItem key={d._id} value={d._id}>{d.title}</MenuItem>) })}
          {T('manager', 'Reporting manager', { select: true, children: [<MenuItem key="" value="">None</MenuItem>, ...managers.filter((m) => m._id !== editing?._id).map((m) => <MenuItem key={m._id} value={m._id}>{m.firstName} {m.lastName}</MenuItem>)] })}
          {T('employmentType', 'Employment type', { select: true, children: ['Full-time', 'Part-time', 'Intern', 'Contract'].map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>) })}
          {T('workLocation', 'Work location')}
          {T('status', 'Status', { select: true, children: ['Active', 'On Notice', 'Inactive'].map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>) })}
          {!editing && T('role', 'Login role', { select: true, children: ROLES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>) })}
        </Grid>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Cancel</Button><Button variant="contained" onClick={save}>Save employee</Button></DialogActions>
    </Dialog>
  );
}

export default function Employees() {
  const { can } = useAuth();
  const canEdit = can('SuperAdmin', 'HRManager');
  const [data, setData] = useState({ items: [], total: 0 });
  const [q, setQ] = useState({ search: '', department: '', status: '' });
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState(10);
  const [depts, setDepts] = useState([]);
  const [desigs, setDesigs] = useState([]);
  const [dlg, setDlg] = useState({ open: false, editing: null });

  const load = useCallback(() => {
    api.get('/employees', { params: { ...q, page: page + 1, limit: rows } }).then((r) => setData(r.data));
  }, [q, page, rows]);

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  useEffect(() => {
    api.get('/org/departments').then((r) => setDepts(r.data));
    api.get('/org/designations').then((r) => setDesigs(r.data));
  }, []);
  const filter = (k) => (e) => { setQ({ ...q, [k]: e.target.value }); setPage(0); };

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700} sx={{ flex: 1 }}>Employees</Typography>
        {canEdit && <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDlg({ open: true, editing: null })}>Add employee</Button>}
      </Box>
      <Paper sx={{ p: 2, mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField size="small" label="Search name, email or ID" value={q.search} onChange={filter('search')} sx={{ minWidth: 260 }} />
        <TextField size="small" select label="Department" value={q.department} onChange={filter('department')} sx={{ minWidth: 180 }}>
          <MenuItem value="">All</MenuItem>{depts.map((d) => <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>)}
        </TextField>
        <TextField size="small" select label="Status" value={q.status} onChange={filter('status')} sx={{ minWidth: 150 }}>
          <MenuItem value="">All</MenuItem>{['Active', 'On Notice', 'Inactive'].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>
      </Paper>
      <Paper>
        <TableContainer>
          <Table size="small">
            <TableHead><TableRow>{['ID', 'Name', 'Department', 'Designation', 'Type', 'Status', ''].map((h) => <TableCell key={h} sx={{ fontWeight: 600 }}>{h}</TableCell>)}</TableRow></TableHead>
            <TableBody>
              {data.items.map((e) => (
                <TableRow key={e._id} hover>
                  <TableCell>{e.employeeId}</TableCell>
                  <TableCell><b>{e.firstName} {e.lastName}</b><Typography variant="caption" display="block" color="text.secondary">{e.email}</Typography></TableCell>
                  <TableCell>{e.department?.name || '–'}</TableCell><TableCell>{e.designation?.title || '–'}</TableCell>
                  <TableCell>{e.employmentType}</TableCell>
                  <TableCell><Chip size="small" label={e.status} color={color[e.status]} /></TableCell>
                  <TableCell align="right">{canEdit && <IconButton aria-label="Edit" onClick={() => setDlg({ open: true, editing: e })}><EditIcon fontSize="small" /></IconButton>}</TableCell>
                </TableRow>
              ))}
              {data.items.length === 0 && <TableRow><TableCell colSpan={7} align="center" sx={{ py: 5, color: 'text.secondary' }}>No employees match. Change the filters or add a new employee.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={data.total} page={page} onPageChange={(_, p) => setPage(p)} rowsPerPage={rows} onRowsPerPageChange={(e) => { setRows(+e.target.value); setPage(0); }} rowsPerPageOptions={[10, 25, 50]} />
      </Paper>
      <EmployeeDialog {...dlg} onClose={() => setDlg({ open: false, editing: null })} depts={depts} desigs={desigs} onSaved={load} />
    </>
  );
}

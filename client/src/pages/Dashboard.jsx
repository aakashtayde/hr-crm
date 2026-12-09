import { useEffect, useState } from 'react';
import { Grid, Paper, Typography, Box, LinearProgress } from '@mui/material';
import api from '../api';
import { useAuth } from '../AuthContext';

const Stat = ({ label, value }) => (
  <Paper sx={{ p: 2.5 }}><Typography color="text.secondary" variant="body2">{label}</Typography>
    <Typography variant="h4" fontWeight={700}>{value ?? '–'}</Typography></Paper>
);

export default function Dashboard() {
  const { user, can } = useAuth();
  const [s, setS] = useState(null);
  const isAdmin = can('SuperAdmin', 'HRManager');
  useEffect(() => { if (isAdmin) api.get('/employees/stats').then((r) => setS(r.data)); }, [isAdmin]);

  return (
    <>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>Welcome, {user.name.split(' ')[0]}</Typography>
      {!isAdmin && <Typography color="text.secondary">Attendance, leave and payslips will show up here in the next phases.</Typography>}
      {isAdmin && (
        <>
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}><Stat label="Total employees" value={s?.total} /></Grid>
            <Grid item xs={12} sm={4}><Stat label="Active" value={s?.active} /></Grid>
            <Grid item xs={12} sm={4}><Stat label="Joined this month" value={s?.newThisMonth} /></Grid>
          </Grid>
          <Paper sx={{ p: 3 }}>
            <Typography fontWeight={600} sx={{ mb: 2 }}>Headcount by department</Typography>
            {s?.byDepartment.length === 0 && <Typography color="text.secondary">No employees yet. Add the first one from the Employees page.</Typography>}
            {s?.byDepartment.map((d) => (
              <Box key={d.name} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="body2">{d.name}</Typography><Typography variant="body2" fontWeight={600}>{d.count}</Typography></Box>
                <LinearProgress variant="determinate" value={(d.count / s.total) * 100} sx={{ height: 8, borderRadius: 4 }} />
              </Box>
            ))}
          </Paper>
        </>
      )}
    </>
  );
}

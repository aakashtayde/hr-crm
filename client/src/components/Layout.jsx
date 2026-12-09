import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, AppBar, Toolbar, Typography, IconButton, Avatar, Tooltip, useMediaQuery } from '@mui/material';
import DashboardIcon from '@mui/icons-material/SpaceDashboardOutlined';
import PeopleIcon from '@mui/icons-material/PeopleAltOutlined';
import ApartmentIcon from '@mui/icons-material/ApartmentOutlined';
import PersonIcon from '@mui/icons-material/BadgeOutlined';
import LogoutIcon from '@mui/icons-material/LogoutOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import { useState } from 'react';
import { useAuth } from '../AuthContext';

const W = 232;
const NAV = [
  { to: '/', label: 'Dashboard', icon: <DashboardIcon />, roles: null },
  { to: '/employees', label: 'Employees', icon: <PeopleIcon />, roles: ['SuperAdmin', 'HRManager', 'DeptManager'] },
  { to: '/organization', label: 'Organization', icon: <ApartmentIcon />, roles: ['SuperAdmin', 'HRManager'] },
  { to: '/profile', label: 'My profile', icon: <PersonIcon />, roles: null },
];

export default function Layout() {
  const { user, logout, can } = useAuth();
  const nav = useNavigate();
  const mobile = useMediaQuery('(max-width:900px)');
  const [open, setOpen] = useState(false);

  const menu = (
    <Box sx={{ pt: 2 }}>
      <Typography variant="h6" fontWeight={700} sx={{ px: 3, pb: 2, color: 'primary.main' }}>HR CRM</Typography>
      <List sx={{ px: 1.5 }}>
        {NAV.filter((n) => !n.roles || can(...n.roles)).map((n) => (
          <ListItemButton key={n.to} component={NavLink} to={n.to} end={n.to === '/'} onClick={() => setOpen(false)}
            sx={{ borderRadius: 2, mb: 0.5, '&.active': { bgcolor: 'primary.main', color: '#fff', '& .MuiListItemIcon-root': { color: '#fff' } } }}>
            <ListItemIcon sx={{ minWidth: 38 }}>{n.icon}</ListItemIcon><ListItemText primary={n.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Drawer variant={mobile ? 'temporary' : 'permanent'} open={mobile ? open : true} onClose={() => setOpen(false)}
        sx={{ width: W, '& .MuiDrawer-paper': { width: W, boxSizing: 'border-box' } }}>{menu}</Drawer>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #dfe5e3' }}>
          <Toolbar>
            {mobile && <IconButton onClick={() => setOpen(true)} edge="start" sx={{ mr: 1 }}><MenuIcon /></IconButton>}
            <Box sx={{ flex: 1 }} />
            <Box sx={{ textAlign: 'right', mr: 1.5 }}>
              <Typography variant="body2" fontWeight={600}>{user.name}</Typography>
              <Typography variant="caption" color="text.secondary">{user.role}</Typography>
            </Box>
            <Avatar sx={{ bgcolor: 'primary.main', width: 34, height: 34 }}>{user.name[0]}</Avatar>
            <Tooltip title="Log out"><IconButton onClick={async () => { await logout(); nav('/login'); }}><LogoutIcon /></IconButton></Tooltip>
          </Toolbar>
        </AppBar>
        <Box sx={{ p: { xs: 2, md: 3.5 } }}><Outlet /></Box>
      </Box>
    </Box>
  );
}

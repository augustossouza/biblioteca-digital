import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  Toolbar,
  Typography,
} from '@mui/material';
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import { useAuth } from '../context/AuthContext.jsx';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const links = [
    { to: '/books', label: 'Livros', icon: <MenuBookRoundedIcon fontSize="small" /> },
    { to: '/categories', label: 'Categorias', icon: <CategoryRoundedIcon fontSize="small" /> },
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #e7ebef' }}>
        <Toolbar sx={{ minHeight: 72, gap: 2 }}>
          <AutoStoriesRoundedIcon color="primary" />
          <Typography variant="h6" color="primary.dark" fontWeight={800} sx={{ flexGrow: 1 }}>
            Biblioteca Digital
          </Typography>
          <Button
            onClick={() => setMenuOpen((open) => !open)}
            sx={{ display: { xs: 'inline-flex', md: 'none' }, minWidth: 42 }}
            aria-label="Alternar navegação"
          >
            <MenuRoundedIcon />
          </Button>
          <Box sx={{ display: { xs: menuOpen ? 'flex' : 'none', md: 'flex' }, gap: 1 }}>
            {links.map((link) => (
              <Button
                key={link.to}
                component={NavLink}
                to={link.to}
                startIcon={link.icon}
                onClick={() => setMenuOpen(false)}
                sx={{
                  color: 'text.secondary',
                  '&.active': { color: 'primary.main', bgcolor: 'primary.50' },
                }}
              >
                {link.label}
              </Button>
            ))}
          </Box>
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1.25, ml: 1 }}>
            <Avatar sx={{ width: 34, height: 34, bgcolor: 'secondary.main', fontSize: 14 }}>
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </Avatar>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 150 }} noWrap>
              {user?.fullName}
            </Typography>
          </Box>
          <Button color="inherit" onClick={handleLogout} startIcon={<LogoutRoundedIcon />}>
            Sair
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Outlet />
      </Container>
    </Box>
  );
}

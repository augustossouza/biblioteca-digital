import { useState } from 'react';
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../utils/errors.js';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/books" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/books', { replace: true });
    } catch (loginError) {
      setError(getErrorMessage(loginError, 'Confira seu e-mail e sua senha.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="auth-background">
      <Card sx={{ width: '100%', maxWidth: 440, boxShadow: '0 20px 60px rgba(23,43,77,.10)' }}>
        <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Stack spacing={3} component="form" onSubmit={submit}>
            <Stack spacing={1} alignItems="center" textAlign="center">
              <AutoStoriesRoundedIcon color="primary" sx={{ fontSize: 42 }} />
              <Typography variant="h5">Bem-vindo à Biblioteca</Typography>
              <Typography color="text.secondary">Entre para acessar seu catálogo digital.</Typography>
            </Stack>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="E-mail" type="email" autoComplete="email" required autoFocus
              value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <TextField label="Senha" type="password" autoComplete="current-password" required
              value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            <Button type="submit" variant="contained" size="large" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
            <Typography variant="body2" textAlign="center" color="text.secondary">
              Ainda não tem uma conta?{' '}
              <Link component={RouterLink} to="/register" underline="hover">Criar conta</Link>
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}

import { useState } from 'react';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';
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

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/books" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/books', { replace: true });
    } catch (registerError) {
      setError(getErrorMessage(registerError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="auth-background">
      <Card sx={{ width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(23,43,77,.10)' }}>
        <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Stack spacing={2.5} component="form" onSubmit={submit}>
            <Stack spacing={1} alignItems="center" textAlign="center">
              <AutoStoriesRoundedIcon color="primary" sx={{ fontSize: 42 }} />
              <Typography variant="h5">Crie sua conta</Typography>
              <Typography color="text.secondary">Organize seus livros em um só lugar.</Typography>
            </Stack>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField label="Nome completo" autoComplete="name" required autoFocus
              value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
            <TextField label="E-mail" type="email" autoComplete="email" required
              value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <TextField label="Senha (mínimo 8 caracteres)" type="password" autoComplete="new-password"
              inputProps={{ minLength: 8 }} required value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })} />
            <Button type="submit" variant="contained" size="large" disabled={loading}>
              {loading ? 'Criando conta...' : 'Criar conta'}
            </Button>
            <Typography variant="body2" textAlign="center" color="text.secondary">
              Já possui uma conta?{' '}
              <Link component={RouterLink} to="/login" underline="hover">Entrar</Link>
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}

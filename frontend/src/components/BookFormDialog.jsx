import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { getErrorMessage } from '../utils/errors.js';

const emptyBook = {
  title: '',
  author: '',
  isbn: '',
  categoryId: '',
  description: '',
  coverUrl: '',
  publishedDate: '',
};

export default function BookFormDialog({ open, book, categories, onClose, onSave }) {
  const [form, setForm] = useState(emptyBook);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(book
      ? {
          title: book.title || '',
          author: book.author || '',
          isbn: book.isbn || '',
          categoryId: book.categoryId || '',
          description: book.description || '',
          coverUrl: book.coverUrl || '',
          publishedDate: book.publishedDate || '',
        }
      : emptyBook);
    setError('');
  }, [book, open]);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave({
        ...form,
        categoryId: Number(form.categoryId),
        publishedDate: form.publishedDate || null,
        isbn: form.isbn.trim() || null,
        description: form.description.trim() || null,
        coverUrl: form.coverUrl.trim() || null,
      });
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={submit}>
        <DialogTitle>{book ? 'Editar livro' : 'Adicionar livro'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField name="title" label="Título" value={form.title} onChange={updateField} required autoFocus />
            <TextField name="author" label="Autor(a)" value={form.author} onChange={updateField} required />
            <TextField name="categoryId" label="Categoria" value={form.categoryId} onChange={updateField}
              select required>
              {categories.map((category) => (
                <MenuItem key={category.id} value={category.id}>{category.name}</MenuItem>
              ))}
            </TextField>
            <TextField name="isbn" label="ISBN (opcional)" value={form.isbn} onChange={updateField} />
            <TextField name="publishedDate" label="Data de publicação" type="date"
              value={form.publishedDate} onChange={updateField}
              InputLabelProps={{ shrink: true }} />
            <TextField name="coverUrl" label="URL da capa (opcional)" value={form.coverUrl} onChange={updateField} />
            <TextField name="description" label="Descrição" value={form.description}
              onChange={updateField} multiline minRows={3} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={saving || categories.length === 0}>
            {saving ? 'Salvando...' : book ? 'Salvar alterações' : 'Cadastrar livro'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

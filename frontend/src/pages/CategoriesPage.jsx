import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CircularProgress,
  Grid,
  IconButton,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CategoryFormDialog from '../components/CategoryFormDialog.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../services/categoryService.js';
import { getErrorMessage } from '../utils/errors.js';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    listCategories()
      .then((data) => { if (active) setCategories(data); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refresh]);

  const saveCategory = async (data) => {
    if (editingCategory) {
      await updateCategory(editingCategory.id, data);
      setNotice('Categoria atualizada com sucesso.');
    } else {
      await createCategory(data);
      setNotice('Categoria criada com sucesso.');
    }
    setRefresh((current) => current + 1);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteCategory(deletingCategory.id);
      setDeletingCategory(null);
      setNotice('Categoria excluída com sucesso.');
      setRefresh((current) => current + 1);
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
      setDeletingCategory(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}>
        <Box>
          <Typography variant="h4">Categorias</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Agrupe seus livros para manter o acervo organizado.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => {
          setEditingCategory(null);
          setFormOpen(true);
        }}>
          Nova categoria
        </Button>
      </Stack>

      {error && <Alert severity="error" onClose={() => setError('')}>{error}</Alert>}
      {loading ? (
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
          <CircularProgress aria-label="Carregando categorias" />
        </Box>
      ) : categories.length === 0 ? (
        <Card variant="outlined">
          <CardContent sx={{ py: 7, textAlign: 'center' }}>
            <CategoryRoundedIcon color="disabled" sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h6">Nenhuma categoria cadastrada</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Crie uma categoria para classificar seus livros.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {categories.map((category) => (
            <Grid key={category.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <CategoryRoundedIcon color="primary" sx={{ mb: 1 }} />
                  <Typography variant="h6">{category.name}</Typography>
                  <Typography color="text.secondary" variant="body2" sx={{ mt: 0.75 }}>
                    {category.description || 'Sem descrição.'}
                  </Typography>
                </CardContent>
                <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 1.5 }}>
                  <IconButton aria-label={`Editar categoria ${category.name}`} onClick={() => {
                    setEditingCategory(category);
                    setFormOpen(true);
                  }}>
                    <EditOutlinedIcon />
                  </IconButton>
                  <IconButton color="error" aria-label={`Excluir categoria ${category.name}`}
                    onClick={() => setDeletingCategory(category)}>
                    <DeleteOutlineRoundedIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <CategoryFormDialog open={formOpen} category={editingCategory}
        onClose={() => setFormOpen(false)} onSave={saveCategory} />
      <ConfirmDialog
        open={Boolean(deletingCategory)}
        title="Excluir categoria?"
        message={`A categoria “${deletingCategory?.name || ''}” será excluída. Categorias vinculadas a livros não podem ser removidas.`}
        onCancel={() => setDeletingCategory(null)}
        onConfirm={confirmDelete}
        loading={deleting}
      />
      <Snackbar open={Boolean(notice)} autoHideDuration={3500} onClose={() => setNotice('')}
        message={notice} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </Stack>
  );
}

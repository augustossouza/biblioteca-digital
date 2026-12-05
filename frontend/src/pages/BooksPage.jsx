import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import BookFormDialog from '../components/BookFormDialog.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { createBook, deleteBook, listBooks, updateBook } from '../services/bookService.js';
import { listCategories } from '../services/categoryService.js';
import { getErrorMessage } from '../utils/errors.js';

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [error, setError] = useState('');
  const [booksError, setBooksError] = useState('');
  const [categoriesError, setCategoriesError] = useState('');
  const [searchText, setSearchText] = useState('');
  const [query, setQuery] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [deletingBook, setDeletingBook] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setBooksError('');
    listBooks(query)
      .then((data) => { if (active) setBooks(data); })
      .catch((requestError) => { if (active) setBooksError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query, refresh]);

  useEffect(() => {
    let active = true;
    setCategoriesLoading(true);
    setCategoriesError('');
    listCategories()
      .then((data) => { if (active) setCategories(data); })
      .catch((requestError) => {
        if (active) setCategoriesError(getErrorMessage(requestError));
      })
      .finally(() => { if (active) setCategoriesLoading(false); });
    return () => { active = false; };
  }, [refresh]);

  const openCreate = () => {
    setEditingBook(null);
    setFormOpen(true);
  };

  const saveBook = async (data) => {
    if (editingBook) {
      await updateBook(editingBook.id, data);
      setNotice('Livro atualizado com sucesso.');
    } else {
      await createBook(data);
      setNotice('Livro cadastrado com sucesso.');
    }
    setRefresh((current) => current + 1);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteBook(deletingBook.id);
      setDeletingBook(null);
      setNotice('Livro excluído com sucesso.');
      setRefresh((current) => current + 1);
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
      setDeletingBook(null);
    } finally {
      setDeleting(false);
    }
  };

  const submitSearch = (event) => {
    event.preventDefault();
    setQuery(searchText.trim());
  };

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}>
        <Box>
          <Typography variant="h4">Seu catálogo</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Encontre, organize e mantenha seus livros em dia.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openCreate}
          disabled={categoriesLoading || Boolean(categoriesError) || categories.length === 0}>
          Adicionar livro
        </Button>
      </Stack>

      {categoriesError && (
        <Alert severity="error" action={
          <Button color="inherit" onClick={() => setRefresh((current) => current + 1)}>
            Tentar novamente
          </Button>
        }>
          Não foi possível carregar as categorias: {categoriesError}
        </Alert>
      )}
      {categories.length === 0 && !categoriesLoading && !categoriesError && (
        <Alert severity="info" action={<Button component={Link} to="/categories" color="inherit">Criar categoria</Button>}>
          Cadastre uma categoria antes de adicionar livros.
        </Alert>
      )}
      {error && <Alert severity="error" onClose={() => setError('')}>{error}</Alert>}

      <Box component="form" onSubmit={submitSearch} sx={{ display: 'flex', gap: 1.5, maxWidth: 620 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Buscar por título ou autor"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchRoundedIcon color="action" /></InputAdornment>,
          }}
          aria-label="Buscar livros por título ou autor"
        />
        <Button type="submit" variant="outlined">Buscar</Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
          <CircularProgress aria-label="Carregando livros" />
        </Box>
      ) : booksError ? (
        <Alert severity="error">{booksError}</Alert>
      ) : books.length === 0 ? (
        <Card variant="outlined">
          <CardContent sx={{ py: 7, textAlign: 'center' }}>
            <AutoStoriesRoundedIcon color="disabled" sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h6">{query ? 'Nenhum resultado encontrado' : 'Seu catálogo está vazio'}</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {query ? 'Tente outra busca.' : 'Adicione o primeiro livro para começar.'}
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {books.map((book) => (
            <Grid key={book.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {book.coverUrl
                  ? <CardMedia component="img" height="172" image={book.coverUrl} alt={`Capa de ${book.title}`}
                    sx={{ objectFit: 'cover', bgcolor: '#edf2f7' }} />
                  : <Box className="book-cover-fallback"><AutoStoriesRoundedIcon sx={{ fontSize: 48 }} /></Box>}
                <CardContent sx={{ flexGrow: 1 }}>
                  <Chip label={book.categoryName} size="small" color="primary" variant="outlined" sx={{ mb: 1.5 }} />
                  <Typography variant="h6" component="h2" sx={{ lineHeight: 1.3, mb: 0.75 }}>
                    {book.title}
                  </Typography>
                  <Typography color="text.secondary">{book.author}</Typography>
                  {book.isbn && <Typography variant="caption" color="text.disabled" display="block" sx={{ mt: 1 }}>
                    ISBN {book.isbn}
                  </Typography>}
                  {book.description && <Typography variant="body2" color="text.secondary"
                    sx={{ mt: 1.5, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {book.description}
                  </Typography>}
                </CardContent>
                <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 1.5 }}>
                  <IconButton aria-label={`Editar ${book.title}`} onClick={() => {
                    setEditingBook(book);
                    setFormOpen(true);
                  }}>
                    <EditOutlinedIcon />
                  </IconButton>
                  <IconButton color="error" aria-label={`Excluir ${book.title}`}
                    onClick={() => setDeletingBook(book)}>
                    <DeleteOutlineRoundedIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <BookFormDialog open={formOpen} book={editingBook} categories={categories}
        onClose={() => setFormOpen(false)} onSave={saveBook} />
      <ConfirmDialog
        open={Boolean(deletingBook)}
        title="Excluir livro?"
        message={`O livro “${deletingBook?.title || ''}” será removido permanentemente do catálogo.`}
        onCancel={() => setDeletingBook(null)}
        onConfirm={confirmDelete}
        loading={deleting}
      />
      <Snackbar open={Boolean(notice)} autoHideDuration={3500} onClose={() => setNotice('')}
        message={notice} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </Stack>
  );
}

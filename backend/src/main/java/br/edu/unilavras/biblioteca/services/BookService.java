package br.edu.unilavras.biblioteca.services;

import br.edu.unilavras.biblioteca.dto.book.BookRequest;
import br.edu.unilavras.biblioteca.dto.book.BookResponse;
import br.edu.unilavras.biblioteca.entities.Book;
import br.edu.unilavras.biblioteca.entities.Category;
import br.edu.unilavras.biblioteca.exceptions.ConflictException;
import br.edu.unilavras.biblioteca.exceptions.ResourceNotFoundException;
import br.edu.unilavras.biblioteca.repositories.BookRepository;
import br.edu.unilavras.biblioteca.repositories.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BookService {

    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;

    public BookService(BookRepository bookRepository, CategoryRepository categoryRepository) {
        this.bookRepository = bookRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<BookResponse> findAll(String query) {
        List<Book> books = query == null || query.isBlank()
                ? bookRepository.findAllByOrderByTitleAsc()
                : bookRepository.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCaseOrderByTitleAsc(
                        query.trim(), query.trim());
        return books.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public BookResponse findById(Long id) {
        return toResponse(getBook(id));
    }

    public BookResponse create(BookRequest request) {
        String isbn = normalize(request.isbn());
        if (isbn != null && bookRepository.existsByIsbnIgnoreCase(isbn)) {
            throw new ConflictException("Já existe um livro cadastrado com este ISBN.");
        }
        Category category = getCategory(request.categoryId());
        Book book = new Book(request.title().trim(), request.author().trim(), isbn,
                normalize(request.description()), normalize(request.coverUrl()),
                request.publishedDate(), category);
        return toResponse(bookRepository.save(book));
    }

    public BookResponse update(Long id, BookRequest request) {
        Book book = getBook(id);
        String isbn = normalize(request.isbn());
        if (isbn != null && bookRepository.existsByIsbnIgnoreCaseAndIdNot(isbn, id)) {
            throw new ConflictException("Já existe um livro cadastrado com este ISBN.");
        }
        Category category = getCategory(request.categoryId());
        book.update(request.title().trim(), request.author().trim(), isbn,
                normalize(request.description()), normalize(request.coverUrl()),
                request.publishedDate(), category);
        return toResponse(book);
    }

    public void delete(Long id) {
        bookRepository.delete(getBook(id));
    }

    private Book getBook(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Livro não encontrado."));
    }

    private Category getCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada."));
    }

    private BookResponse toResponse(Book book) {
        return new BookResponse(book.getId(), book.getTitle(), book.getAuthor(), book.getIsbn(),
                book.getDescription(), book.getCoverUrl(), book.getPublishedDate(),
                book.getCategory().getId(), book.getCategory().getName());
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}

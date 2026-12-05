package br.edu.unilavras.biblioteca.services;

import br.edu.unilavras.biblioteca.dto.category.CategoryRequest;
import br.edu.unilavras.biblioteca.dto.category.CategoryResponse;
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
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final BookRepository bookRepository;

    public CategoryService(CategoryRepository categoryRepository, BookRepository bookRepository) {
        this.categoryRepository = categoryRepository;
        this.bookRepository = bookRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> findAll() {
        return categoryRepository.findAll().stream()
                .sorted((first, second) -> first.getName().compareToIgnoreCase(second.getName()))
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse findById(Long id) {
        return toResponse(getCategory(id));
    }

    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Já existe uma categoria com este nome.");
        }
        return toResponse(categoryRepository.save(new Category(name, normalize(request.description()))));
    }

    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = getCategory(id);
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new ConflictException("Já existe uma categoria com este nome.");
        }
        category.update(name, normalize(request.description()));
        return toResponse(category);
    }

    public void delete(Long id) {
        Category category = getCategory(id);
        if (bookRepository.existsByCategoryId(id)) {
            throw new ConflictException("Não é possível excluir uma categoria que possui livros.");
        }
        categoryRepository.delete(category);
    }

    private Category getCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada."));
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(category.getId(), category.getName(), category.getDescription());
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}

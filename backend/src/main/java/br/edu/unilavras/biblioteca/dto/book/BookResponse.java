package br.edu.unilavras.biblioteca.dto.book;

import java.time.LocalDate;

public record BookResponse(
        Long id,
        String title,
        String author,
        String isbn,
        String description,
        String coverUrl,
        LocalDate publishedDate,
        Long categoryId,
        String categoryName
) {
}

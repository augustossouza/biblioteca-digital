package br.edu.unilavras.biblioteca.dto.book;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record BookRequest(
        @NotBlank @Size(max = 160) String title,
        @NotBlank @Size(max = 120) String author,
        @Size(max = 20) String isbn,
        @Size(max = 2000) String description,
        @Size(max = 500) String coverUrl,
        LocalDate publishedDate,
        @NotNull Long categoryId
) {
}

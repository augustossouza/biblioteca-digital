package br.edu.unilavras.biblioteca.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(min = 8, message = "A senha deve ter pelo menos 8 caracteres.")
        @MaxUtf8Bytes(max = 72) String password
) {
}

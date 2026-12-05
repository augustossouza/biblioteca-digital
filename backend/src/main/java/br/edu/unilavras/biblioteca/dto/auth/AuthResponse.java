package br.edu.unilavras.biblioteca.dto.auth;

public record AuthResponse(
        String token,
        String tokenType,
        Long userId,
        String fullName,
        String email
) {
}

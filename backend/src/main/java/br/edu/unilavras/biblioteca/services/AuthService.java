package br.edu.unilavras.biblioteca.services;

import br.edu.unilavras.biblioteca.dto.auth.AuthResponse;
import br.edu.unilavras.biblioteca.dto.auth.LoginRequest;
import br.edu.unilavras.biblioteca.dto.auth.RegisterRequest;
import br.edu.unilavras.biblioteca.entities.AppUser;
import br.edu.unilavras.biblioteca.exceptions.ConflictException;
import br.edu.unilavras.biblioteca.repositories.UserRepository;
import br.edu.unilavras.biblioteca.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("Já existe uma conta cadastrada com este e-mail.");
        }
        AppUser user = userRepository.save(new AppUser(
                request.fullName().trim(), email, passwordEncoder.encode(request.password())));
        return createResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password()));
        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("Conta autenticada não encontrada."));
        return createResponse(user);
    }

    private AuthResponse createResponse(AppUser user) {
        return new AuthResponse(jwtService.generateToken(user.getEmail()), "Bearer",
                user.getId(), user.getFullName(), user.getEmail());
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}

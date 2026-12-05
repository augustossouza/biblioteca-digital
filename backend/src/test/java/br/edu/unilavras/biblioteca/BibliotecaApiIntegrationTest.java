package br.edu.unilavras.biblioteca;

import br.edu.unilavras.biblioteca.dto.auth.RegisterRequest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BibliotecaApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void acceptsPasswordAt72Utf8Bytes() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "Teste Limite",
                "limit-" + UUID.randomUUID() + "@biblioteca.dev",
                "a".repeat(72));

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tokenType").value("Bearer"));
    }

    @Test
    void rejectsPasswordsOver72Utf8BytesWithFieldValidation() throws Exception {
        RegisterRequest request = new RegisterRequest(
                "Teste Unicode",
                "utf8-" + UUID.randomUUID() + "@biblioteca.dev",
                "\u00e9".repeat(37));

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.password")
                        .value("A senha deve ter no máximo 72 bytes em UTF-8."));
    }

    @Test
    void protectedLibraryCrudRequiresJwtAndPersistsChanges() throws Exception {
        mockMvc.perform(get("/api/books"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/h2-console"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("Biblioteca Digital API"));

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Leitora Teste","email":"teste@biblioteca.dev","password":"senha-segura-123"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tokenType").value("Bearer"));

        MvcResult login = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"teste@biblioteca.dev","password":"senha-segura-123"}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode loginBody = objectMapper.readTree(login.getResponse().getContentAsString());
        String token = loginBody.get("token").asText();
        String bearer = "Bearer " + token;

        MvcResult categoryResult = mockMvc.perform(post("/api/categories")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ficção","description":"Romances e contos"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long categoryId = objectMapper.readTree(categoryResult.getResponse().getContentAsString())
                .get("id").asLong();

        MvcResult bookResult = mockMvc.perform(post("/api/books")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Livro Inicial","author":"Autora Teste","isbn":"978-0000000001","categoryId":%d}
                                """.formatted(categoryId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.categoryName").value("Ficção"))
                .andReturn();
        long bookId = objectMapper.readTree(bookResult.getResponse().getContentAsString())
                .get("id").asLong();

        mockMvc.perform(get("/api/books").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Livro Inicial"));

        mockMvc.perform(put("/api/books/{id}", bookId)
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Livro Atualizado","author":"Autora Teste","isbn":"978-0000000001","categoryId":%d}
                                """.formatted(categoryId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Livro Atualizado"));

        mockMvc.perform(delete("/api/books/{id}", bookId).header("Authorization", bearer))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/books/{id}", bookId).header("Authorization", bearer))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", containsString("Livro não encontrado")));
        mockMvc.perform(delete("/api/categories/{id}", categoryId).header("Authorization", bearer))
                .andExpect(status().isNoContent());
    }
}

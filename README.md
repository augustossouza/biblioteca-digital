# Biblioteca Digital

Aplicação Full Stack para organizar um acervo de livros por categorias. O projeto foi criado para o Trabalho Final de Frameworks Web II (Unilavras) e inclui API REST persistente, interface React responsiva, autenticação JWT e documentação Swagger.

## Integrantes

- Augusto Tadeu Rodrigues Souza

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Backend | Java 25, Spring Boot 3.5.7, Spring Web, Spring Data JPA, Spring Security, BCrypt, JWT (JJWT), H2 (local), PostgreSQL (produção), springdoc-openapi, Maven |
| Frontend | React 19, Vite 7, JavaScript, React Router DOM 7, Axios, Material UI 7 |

## Estrutura

```text
backend/
  src/main/java/br/edu/unilavras/biblioteca/
    config/         Segurança, CORS e OpenAPI
    controllers/    Endpoints REST
    dto/            Contratos de entrada e saída
    entities/       Usuário, livro e categoria
    exceptions/     Tratamento padronizado de erros
    repositories/   Persistência Spring Data JPA
    security/       Filtro e serviço JWT
    services/       Regras de negócio
  src/test/         Teste de integração da API
frontend/
  src/
    components/     Layout, formulários e diálogos reutilizáveis
    context/        Estado da autenticação
    pages/          Login, registro, livros e categorias
    services/       Cliente Axios e serviços da API
    utils/          Apresentação de erros
```

## Requisitos para execução

- Java 25 (o projeto declara compatibilidade com Java 25).
- Maven 3.9 ou superior.
- Node.js 20.19+ (ou 22.12+) e npm compatível com a versão instalada.
- Navegador moderno.

No desenvolvimento, o perfil `local` usa H2 em arquivo (`backend/data/biblioteca.mv.db`) para preservar os dados entre inicializações. Em produção, use PostgreSQL e o perfil `prod`; o backend não tem fallback para H2, usuário `sa` ou senha vazia. O H2 Console só é habilitado no perfil `local`, que também vincula o servidor a `127.0.0.1`.

## Configuração

### Backend

#### Execução local

Ative o perfil `local` para usar H2. Defina também uma chave aleatória para assinatura JWT; ela deve ser Base64 e conter pelo menos 32 bytes. No PowerShell:

```powershell
$env:SPRING_PROFILES_ACTIVE = 'local'
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
```

O perfil local usa `jdbc:h2:file:./data/biblioteca;DB_CLOSE_ON_EXIT=FALSE`, usuário `sa` e senha vazia apenas para desenvolvimento. Para o frontend local, `VITE_API_URL` pode ser omitida (usa `http://localhost:8080`) ou definida em `frontend/.env`.

#### Publicação

Ative `prod` e configure as variáveis abaixo no ambiente do backend (não as grave no repositório). O perfil exige PostgreSQL e não usa credenciais padrão:

| Variável | Obrigatória | Descrição |
|---|---|---|
| `SPRING_PROFILES_ACTIVE` | Sim (`prod`) | Ativa configuração de produção |
| `DATABASE_URL` | Sim | URL JDBC PostgreSQL, por exemplo `jdbc:postgresql://<host>:5432/<database>?sslmode=require` |
| `DATABASE_USERNAME` | Sim | Usuário fornecido pelo ambiente de banco |
| `DATABASE_PASSWORD` | Sim | Senha fornecida pelo ambiente de banco |
| `JWT_SECRET` | Sim | Chave Base64 aleatória com pelo menos 32 bytes |
| `FRONTEND_ORIGIN` | Sim | Origem pública do frontend: `https://biblioteca-digital-jr4579oz3-augusto-ce75.vercel.app` |
| `PORT` | Não | Porta do backend (padrão `8080`) |
| `JWT_EXPIRATION_MS` | Não | Validade do token em milissegundos (padrão `3600000`) |

O driver PostgreSQL é incluído no backend. Configure no provedor de hospedagem a URL, o usuário e a senha entregues pelo banco; nenhum valor de credencial é fornecido pelo projeto. Use armazenamento persistente no banco e HTTPS na publicação.

#### Render com Docker

Crie um Web Service no Render com o diretório raiz `backend` e o caminho do Dockerfile `Dockerfile` (relativo ao diretório raiz). Configure as variáveis de ambiente obrigatórias acima (`DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET` e `FRONTEND_ORIGIN`). A imagem ativa o perfil `prod`; a aplicação lê a porta atribuída pelo Render através de `PORT`, com fallback para `8080`. Não é necessário definir credenciais no Dockerfile.

Configurações reconhecidas:

| Variável | Padrão | Descrição |
|---|---|---|
| `JWT_SECRET` | obrigatória | Chave Base64 para assinatura e validação JWT |
| `JWT_EXPIRATION_MS` | `3600000` | Validade do token em milissegundos (1 hora) |
| `PORT` | `8080` | Porta HTTP do backend |
| `DATABASE_URL` | Obrigatória fora do perfil `local`/`test` | URL JDBC do banco |
| `DATABASE_USERNAME` | Obrigatória fora do perfil `local`/`test` | Usuário do banco |
| `DATABASE_PASSWORD` | Obrigatória fora do perfil `local`/`test` | Senha do banco |
| `FRONTEND_ORIGIN` | `http://localhost:5173` (local) | Origem autorizada pelo CORS; obrigatória em `prod` |

Não ative o perfil `local` em produção. O H2 Console permanece desabilitado fora dele.

### Frontend

Copie `frontend/.env.example` para `frontend/.env` se precisar alterar a URL local da API. Para publicar, defina `VITE_API_URL` com a origem pública do backend **antes do build**; o build de produção falha se essa variável estiver ausente. Essa variável é incorporada ao bundle pelo Vite.

## Como executar localmente

Abra um terminal PowerShell para o backend:

```powershell
cd backend
$env:SPRING_PROFILES_ACTIVE = 'local'
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
mvn spring-boot:run
```

Mantenha esse terminal aberto para que as variáveis de ambiente permaneçam ativas.

Em outro terminal, inicie o frontend:

```powershell
cd frontend
npm install
npm run dev
```

A aplicação fica em `http://localhost:5173`. A API fica em `http://localhost:8080`.

## Testes

Na pasta `backend/`, com Java 25 e Maven instalados:

```powershell
mvn test
```

O teste de integração verifica que as rotas CRUD exigem JWT, registra e autentica uma conta, cria e consulta categoria/livro, atualiza e exclui livro e consulta a especificação OpenAPI. O perfil de teste usa banco H2 em memória; a execução normal usa o banco H2 em arquivo.

Para validar a compilação de produção do frontend, na pasta `frontend/`:

```powershell
npm install
$env:VITE_API_URL = 'http://localhost:8080'
npm run build
```

Para o build de publicação, substitua `http://localhost:8080` pela URL pública da API.

## Endpoints principais

Autenticação pública:

| Método | Rota | Resultado |
|---|---|---|
| `POST` | `/auth/register` | Registra usuário e retorna JWT |
| `POST` | `/auth/login` | Autentica e retorna JWT |

Envie `Authorization: Bearer <token>` para os endpoints abaixo:

| Método | Rota | Resultado |
|---|---|---|
| `GET` | `/api/books?q={termo}` | Lista livros; busca opcional por título/autor |
| `GET` | `/api/books/{id}` | Consulta livro |
| `POST` | `/api/books` | Cadastra livro associado a uma categoria |
| `PUT` | `/api/books/{id}` | Atualiza livro |
| `DELETE` | `/api/books/{id}` | Exclui livro |
| `GET` | `/api/categories` | Lista categorias |
| `GET` | `/api/categories/{id}` | Consulta categoria |
| `POST` | `/api/categories` | Cadastra categoria |
| `PUT` | `/api/categories/{id}` | Atualiza categoria |
| `DELETE` | `/api/categories/{id}` | Exclui categoria sem livros vinculados |

Os erros da API incluem status, mensagem, caminho e, em erros de validação, campos inválidos. E-mail de usuário, ISBN de livro e nome de categoria são únicos.

## Swagger e banco local

- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- H2 Console: `http://localhost:8080/h2-console` (somente com o perfil `local`)
- JDBC URL no H2 Console: `jdbc:h2:file:./data/biblioteca`
- Usuário H2 local: `sa`; senha vazia apenas no perfil `local`.

No Swagger, use **Authorize** e informe o token retornado pelo login/registro. O frontend armazena a sessão em `sessionStorage` durante a aba e envia o token no cabeçalho `Authorization` das requisições protegidas; o botão **Sair** encerra a sessão local.

## Acesso à aplicação

- Frontend: [https://biblioteca-digital-jr4579oz3-augusto-ce75.vercel.app](https://biblioteca-digital-jr4579oz3-augusto-ce75.vercel.app)
- Backend/API: [https://biblioteca-digital-yq9q.onrender.com](https://biblioteca-digital-yq9q.onrender.com)
- Swagger: [https://biblioteca-digital-yq9q.onrender.com/swagger-ui/index.html](https://biblioteca-digital-yq9q.onrender.com/swagger-ui/index.html)
- Repositório GitHub: [https://github.com/augustossouza/biblioteca-digital](https://github.com/augustossouza/biblioteca-digital)

## Entrega

- Vídeo de demonstração (Drive/YouTube): **inserir link após gravação**

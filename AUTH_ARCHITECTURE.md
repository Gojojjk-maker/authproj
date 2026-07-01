# AuthProj — Architecture & Data Flow

This document describes the phases, modules, layouts, and data flows implemented in the AuthProj demo. It is intended to give a clear, visual overview of how pieces connect and how data moves between them.

---

## High-level phases

- Phase 1 — Project bootstrapping
  - Initialize Node/Express server and project structure.
  - Add packages: `express`, `mongoose`, `jsonwebtoken`, `bcrypt`, `cookie-parser`, `dotenv`.

- Phase 2 — Database & model
  - Add MongoDB connection helper (`src/config/db.js`).
  - Create `User` model (`src/models/User.js`) with fields: `email`, `username`, `password` (hashed), `refreshToken`, `createdAt`.

- Phase 3 — Auth controllers & routes
  - Implement `src/controllers/authController.js` with register, login, refreshToken, logout, protected handlers.
  - Add `src/routes/auth.js` to expose API endpoints under `/api`.

- Phase 4 — Middleware
  - Add `verifyAccessToken` (`src/middleware/verifyAccessToken.js`) to validate JWT access tokens.
  - Global `errorHandler` middleware (`src/middleware/errorHandler.js`) to centralise errors.

- Phase 5 — Frontend demo & tests
  - Original simple static demo in `public/` (HTML + `public/app.js`).
  - Add a React client scaffold (`client/`) and production build written into `public/` so Express can serve it.
  - Add test runner `tests/run-tests.js` and DB check `scripts/check-users.js` for automated validation.

---

## Modules and where they live

- Server entry
  - `src/server.js` — app bootstrap, middleware registration, static serving, SPA fallback, and starting the HTTP server.

- Configuration
  - `src/config/db.js` — connects Mongoose to MongoDB (reads `MONGO_URI` from `.env`).

- Models
  - `src/models/User.js` — Mongoose schema + `pre('save')` password hashing and `comparePassword` helper.

- Controllers
  - `src/controllers/authController.js` — register/login/refresh/logout/protected implementations and token generation helpers.

- Routes
  - `src/routes/auth.js` — maps HTTP endpoints to controller functions.

- Middleware
  - `src/middleware/verifyAccessToken.js` — checks Authorization header and verifies JWT.
  - `src/middleware/errorHandler.js` — catches errors and sends JSON responses.

- Frontend
  - `public/` — static build output (served by Express). Contains demo UI when built.
  - `client/` — Vite + React source. Build target writes to `../public` for production serving on port 5000.

- Utilities / Scripts
  - `tests/run-tests.js` — programmatic test runner that starts server, exercises `/api/register`, `/api/login`, `/api/protected`, `/api/logout` flows, then stops server.
  - `scripts/check-users.js` — quick DB inspector that counts and lists recent users (uses `src/models/User.js`).

---

## API endpoints (root: `/api`)

- `POST /api/register` — body: `{ email, username?, password }` → checks existing user → creates `User` document (password hashed server-side) → returns 201 on success.
- `POST /api/login` — body: `{ email, password }` → verifies password → generates `accessToken` (JWT) and `refreshToken` (JWT) → saves `refreshToken` on the user document and sets an httpOnly cookie `refreshToken` → returns access token in JSON.
- `POST /api/refresh-token` — reads `refreshToken` cookie → verifies and matches DB-stored token → issues new `accessToken`.
- `POST /api/logout` — clears cookie and removes `refreshToken` from user record.
- `GET /api/protected` — protected route; requires `Authorization: Bearer <accessToken>` header; middleware verifies token and forwards request to controller.

---

## Data flow (sequence)

```mermaid
sequenceDiagram
    participant Client
    participant Express
    participant Controllers
    participant DB as MongoDB

    Note over Client: Register flow
    Client->>Express: POST /api/register {email, password}
    Express->>Controllers: authController.register
    Controllers->>DB: User.findOne(email)
    alt user not exists
      Controllers->>DB: new User({...}) -> save()
      DB-->>Controllers: saved user
      Controllers-->>Client: 201 { message: 'User registered' }
    else user exists
      Controllers-->>Client: 409 { message: 'User already exists' }
    end

    Note over Client: Login flow
    Client->>Express: POST /api/login {email, password}
    Express->>Controllers: authController.login
    Controllers->>DB: User.findOne(email)
    DB-->>Controllers: user
    Controllers->>Controllers: user.comparePassword(password)
    alt match
      Controllers->>Controllers: generateAccessToken(user)
      Controllers->>Controllers: generateRefreshToken(user)
      Controllers->>DB: user.refreshToken = refreshToken; user.save()
      Controllers-->>Client: 200 { accessToken }
      Note right of Client: server set httpOnly cookie refreshToken
    else
      Controllers-->>Client: 401 { message: 'Invalid credentials' }
    end

    Note over Client: Accessing protected route
    Client->>Express: GET /api/protected (Authorization: Bearer <accessToken>)
    Express->>Controllers: verifyAccessToken middleware -> jwt.verify
    Controllers-->>Client: 200 { message: 'This is protected data', user }
```

---

## Component diagram (how modules connect)

```mermaid
flowchart LR
  Client[Browser / React SPA]
  Server[Express app (src/server.js)]
  AuthRoutes[/api/* (src/routes/auth.js)]
  Controllers[src/controllers/authController.js]
  Middleware[verifyAccessToken + errorHandler]
  UserModel[(User model src/models/User.js)]
  MongoDB[(MongoDB)]

  Client -->|HTTP /api/*| Server
  Server --> AuthRoutes
  AuthRoutes --> Controllers
  Server --> Middleware
  Controllers --> UserModel
  UserModel --> MongoDB
```

---

## Files touched/created during development

- `check.js` — simple DB connectivity checker (used early to verify MONGO_URI and DNS resolution). (root)
- `src/server.js` — Express bootstrap; sets DNS resolvers before DB connect; serves static built client; SPA fallback.
- `src/config/db.js` — Mongoose connection helper.
- `src/models/User.js` — Mongoose schema and password hashing.
- `src/controllers/authController.js` — contains token helpers and endpoint logic.
- `src/routes/auth.js` — maps `/api/register`, `/api/login`, etc.
- `src/middleware/verifyAccessToken.js` and `src/middleware/errorHandler.js` — auth gating and errors.
- `public/` — static assets (React build output after `client` build).
- `client/` — Vite + React source (App.jsx, Login.jsx, Register.jsx, styles). Built into `public/` for production serving on port 5000.
- `tests/run-tests.js` — automated login/register tests.
- `scripts/check-users.js` — DB inspector to confirm user documents were stored.

---

## Security notes

- Access tokens are kept in memory only in the demo UI; refresh tokens are stored server-side and sent as `httpOnly` cookies to prevent JS access.
- Passwords are hashed server-side with `bcrypt` before saving.
- The demo intentionally avoids showing refresh tokens in the UI.

---

## How to run the full stack on one port (5000)

1. Build the client into `public/`:

```bash
cd client
npm install
npm run build   # writes into ../public
```

2. Start the backend (serves API and static files):

```bash
node src/server.js
```

Open http://localhost:5000 — both the SPA and API are served from the same origin.

---

If you'd like, I can also generate a smaller PNG export of the diagrams or add more detailed sequence diagrams for refresh-token rotation, logout race cases, and multi-device scenarios.

---

File: `AUTH_ARCHITECTURE.md`

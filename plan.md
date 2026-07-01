# Authentication System — Build Strategy
### Stack: Node.js + Express + MongoDB Atlas + JWT (Access + Refresh Tokens) + Postman

---

## Phase 0 — Planning & Setup

- Decide project structure: `models/`, `routes/`, `controllers/`, `middleware/`, `config/`
- Initialize Node project: `npm init -y`
- Core packages to install later: `express`, `mongoose`, `bcrypt`, `jsonwebtoken`, `dotenv`, `cookie-parser`, `cors`
- Create a `.env` file (never commit it) to hold:
  - `MONGO_URI`
  - `ACCESS_TOKEN_SECRET`
  - `REFRESH_TOKEN_SECRET`
  - `ACCESS_TOKEN_EXPIRY`
  - `REFRESH_TOKEN_EXPIRY`
  - `PORT`

---

## Phase 1 — MongoDB Atlas Setup

1. Create a free MongoDB Atlas cluster.
2. Create a Database User (separate from your Atlas login) with a strong password.
3. Whitelist your IP (or `0.0.0.0/0` temporarily for dev/testing).
4. Get the connection string (SRV URI) and store it in `.env` as `MONGO_URI`.
5. Test the connection with a simple Mongoose `connect()` script before building anything else — confirm "Connected to DB" in console.

---

## Phase 2 — Define the User Schema

- Fields: `username` or `email`, `password` (hashed), `refreshToken` (single string field — holds only the latest active refresh token, enforcing single-device login), `createdAt`.
- Add a **pre-save hook** to hash the password with `bcrypt` before storing — this ensures plaintext passwords are *never* stored.
- Add an **instance method** like `comparePassword()` that uses `bcrypt.compare()` to check login attempts against the hashed value.

> This is the core of your requirement: credentials are only considered "valid" if the bcrypt comparison of the entered password matches the stored hash exactly. No partial or case-insensitive matching.

---

## Phase 3 — Token Strategy Design

Before coding, decide the rules:

| Token | Purpose | Lifespan | Storage (client) |
|---|---|---|---|
| Access Token | Grants access to protected routes | Short (e.g. 15 min) | Memory / Authorization header |
| Refresh Token | Used to issue new access tokens | Long (e.g. 7 days) | HTTP-only cookie (recommended) or secure storage |

**Decisions locked in for this project:**
- Refresh tokens **will** be stored in the DB (per user) so they can be invalidated on logout.
- **Single-device login**: each user document stores a single `refreshToken` field (not an array). Logging in from a new device/browser overwrites the old token, which automatically logs out the previous session next time it tries to refresh.
- Signing secrets must be different for access vs refresh tokens.

---

## Phase 4 — Build Auth Endpoints (Logic Only, Plan First)

1. **POST `/register`**
   - Validate input → check if user exists → hash password → save user → respond success (no tokens yet, or optionally auto-login).

2. **POST `/login`**
   - Find user by username/email.
   - If not found → generic "invalid credentials" message (don't reveal whether it's username or password that's wrong — security best practice).
   - Compare entered password with stored hash using bcrypt.
   - **Only if match is exact** → generate Access Token + Refresh Token.
   - Save the new refresh token in DB against that user, **overwriting any previously stored token** (this is what enforces single-device login — the old session's refresh token becomes invalid immediately).
   - Send Access Token in response body, Refresh Token as HTTP-only cookie.
   - Respond with success message only on exact match — anything else returns a generic auth failure.

3. **POST `/refresh-token`**
   - Read refresh token from cookie.
   - Verify it against `REFRESH_TOKEN_SECRET`.
   - Check it matches what's stored in DB for that user (prevents reuse of revoked tokens).
   - Issue a new Access Token.

4. **POST `/logout`**
   - Clear refresh token from DB and clear the cookie.

5. **GET `/protected` (test route)**
   - Middleware verifies Access Token from `Authorization: Bearer <token>` header.
   - If valid → return protected data.

---

## Phase 5 — Middleware

- `verifyAccessToken` — checks header, verifies JWT, attaches `req.user`, rejects with 401 if invalid/expired.
- Centralized error handler — consistent JSON error format across all routes.

---

## Phase 6 — Postman Testing Plan

Set up a Postman Collection with environment variables: `baseUrl`, `accessToken`, `refreshToken`.

Test sequence:
1. **Register** a new user → expect 201.
2. **Register same user again** → expect conflict/error.
3. **Login with correct credentials** → expect 200 + success message + tokens.
4. **Login with wrong password** → expect 401 + generic failure message.
5. **Login with wrong username** → expect 401 + same generic failure message (don't leak which field was wrong).
6. **Access protected route with valid access token** → expect 200.
7. **Access protected route with no/invalid token** → expect 401.
8. **Wait for access token to expire (or shorten expiry for testing)** → call `/refresh-token` → expect new access token.
9. **Logout** → then try refresh again → expect rejection (token invalidated).

Use Postman's **"Tests" tab** to auto-save tokens from responses into environment variables, so you don't copy-paste manually between requests.

---

## Phase 7 — Security Hardening (after core flow works)

- Rate-limit `/login` to prevent brute force.
- Use `helmet` for HTTP headers.
- Set cookies with `httpOnly`, `secure`, `sameSite` flags.
- Never log raw passwords or tokens.
- Rotate refresh tokens on each use (optional but more secure).

---

## Phase 8 — Polish & Deploy

- Move secrets to environment variables on hosting platform.
- Add input validation (e.g. `express-validator` or `zod`).
- Final end-to-end Postman regression run before going live.

---

### Next Step
Once you're ready, share the exact token requirements (expiry times, payload fields, single vs multi-device sessions) and I'll help you write the actual code for the phase you want to start with.
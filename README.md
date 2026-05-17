# jwt

A full-stack example of JWT-based authentication using a Bun/Express backend and a plain HTML/JS frontend.

---

## Running the project

**Backend** (port 3000):
```bash
bun install
bun run index.ts
```

**Frontend** (port 5173):
```bash
cd frontend-test
bun install
bun run index.ts
```

Then open `http://localhost:5173` in your browser.

### Environment variables (`.env`)

| Variable | Description |
|----------|-------------|
| `SECRET` | Base64-encoded secret key used to sign and verify JWTs |
| `SQLITE`  | Path to the SQLite database file (defaults to `auth.db`) |

---

## How JWT works

A **JSON Web Token (JWT)** is a compact, self-contained string used to securely transmit claims between two parties. It has three Base64URL-encoded parts separated by dots:

```
header.payload.signature
```

- **Header** — the token type (`JWT`) and signing algorithm (e.g. `HS256`).
- **Payload** — the claims: arbitrary key/value data such as who issued the token (`iss`) and when it expires (`exp`). This data is encoded, not encrypted, so it is readable by anyone.
- **Signature** — a cryptographic hash of the header and payload, signed with a secret key. This is what prevents tampering — if any part of the token is modified, the signature will no longer match.

Because the signature can only be produced by whoever holds the secret key, the server can verify a token's authenticity without storing any session state. The token itself is the proof of identity.

A typical JWT in this project looks like:
```
eyJhbGciOiJIUzI1NiJ9.eyJpc3MiOiIxMjcuMC4wLjEiLCJleHAiOjE3Nzg5NjQxMjd9.7PjQp...
```

---

## How it is implemented here

### 1. Password storage (`routes/auth.ts`)

Passwords are never stored in plain text. On registration, `bcrypt` generates a random salt and produces a hash of the password combined with that salt. Both the hash and the salt are stored in the SQLite database alongside the username.

```
users table: user (PK) | pwdhash | salt
```

On login, the submitted password is hashed using the stored salt and compared against the stored hash. If they match, authentication succeeds.

### 2. Token issuance (`routes/auth.ts`)

After a successful login, the server uses the `jose` library to create a signed JWT. The token is signed symmetrically with **HS256** using the `SECRET` from the environment (decoded from Base64). The payload contains:

- `iss` — the requester's IP address (set as the issuer claim)
- `exp` — expiry time, 2 hours from issuance

The signed token string is returned to the client in the JSON response as `{ status: 200, token: "..." }`.

### 3. Token verification middleware (`index.ts`)

Every incoming request passes through the `checkJWT` middleware before reaching any route. The middleware:

1. Checks if the request path matches an **exception list** (currently `/auth/*`) — auth routes are public and skip verification.
2. For all other routes, reads the `Authorization` header and expects the format `Bearer <token>`.
3. Calls `jose.jwtVerify()` with the same `SECRET` to validate the signature and claims.
4. Handles specific failure cases with distinct error responses:
   - Expired token → `401 Expired token`
   - Malformed structure → `401 Malformed token`
   - Bad signature → `401 Invalid token`
   - Failed claim check → `401 Invalid claims`

If verification passes, the request continues to the route handler via `next()`.

### 4. Token storage and use (`frontend-test/app.js`)

After a successful login response, the frontend stores the token in `localStorage`:

```js
localStorage.setItem("jwt", token);
```

On every subsequent request, `authedHeaders()` reads the token from `localStorage` and attaches it to the `Authorization` header:

```js
headers["Authorization"] = `Bearer ${token}`;
```

The frontend also uses the presence of the token in `localStorage` to gate access to protected pages — `requireAuth()` redirects unauthenticated users to `/login`, and `redirectIfAuthed()` skips the login/register pages if a token is already stored.

Logging out calls `clearToken()`, which removes the token from `localStorage`, after which the middleware will reject any further requests from that client.

---

## Request flow summary

```
Register:  client → POST /auth/register → bcrypt hash → store in DB
Login:     client → POST /auth/login → verify hash → sign JWT → return token
Protected: client → GET /any-route (Bearer token) → checkJWT → verify signature → allow/deny
```

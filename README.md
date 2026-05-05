# Repurify — AI Content Repurposing Platform

> Write once. Publish everywhere.

Transform long-form text into LinkedIn posts, Twitter threads, newsletters,
blog summaries, and hooks — in your brand voice, in seconds.

---

## Tech Stack

| Layer    | Technology                             |
|----------|----------------------------------------|
| Frontend | React 18, React Router v6, React Query |
| Backend  | Node.js 18+, Express 4                 |
| AI       | Google Gemini 1.5 Flash                |
| Database | MongoDB Atlas (Mongoose)               |
| Auth     | JWT + bcryptjs                         |

---

## Quick Start

### Backend

```bash
cd backend
cp .env.example .env       # Fill MONGODB_URI, JWT_SECRET, GEMINI_API_KEY
npm install
npm run dev                # → http://localhost:5000
```

Verify: `GET http://localhost:5000/health` returns `{ "status": "ok" }`

### Frontend

```bash
cd frontend
cp .env.example .env.local
# Set REACT_APP_API_URL=http://localhost:5000/api
npm install
npm start                  # → http://localhost:3000
```

---

## How Frontend Connects to Backend

```
User Action in React
  → service function (e.g. repurposeService.generate())
    → Axios apiClient (auto-attaches JWT token from localStorage)
      → Express route → auth middleware → controller
        → MongoDB / Gemini API
          → JSON response
            → React Query cache update → UI re-renders
```

### Auth flow

1. Register/Login → `POST /api/auth/register` or `/login`
2. Backend hashes password (bcryptjs, 12 rounds), signs JWT (7-day expiry)
3. Token stored in `localStorage` as `repurify_token`
4. Axios interceptor attaches `Authorization: Bearer <token>` to every request
5. `protect` middleware verifies JWT on every protected route
6. On page reload: `AuthContext` calls `GET /api/auth/me` to restore session

### AI generation flow

1. User pastes content + picks platforms → clicks Generate
2. Content saved to MongoDB via `POST /api/content`
3. `POST /api/repurpose` → controller checks quota → loads brand profile
4. `gemini.service.js`:
   - Large content (>4000 tokens) → chunked → each chunk summarised → recombined
   - `promptEngine.buildPrompt()` injects brand voice (tone, style, keywords, writing sample)
   - All platforms generated in **parallel** via Gemini API
   - Failed calls retried with exponential backoff
5. Each output scored (readability + engagement, 0–100)
6. Outputs saved to MongoDB, usage counter incremented
7. Frontend cache invalidated → Dashboard counts refresh automatically

---

## API Reference

### Auth
```
POST   /api/auth/register     Create account → JWT
POST   /api/auth/login        Sign in → JWT
POST   /api/auth/logout       Clear session
GET    /api/auth/me           Get current user (protected)
PATCH  /api/auth/me           Update name/password
```

### Content
```
GET    /api/content           List content (paginated)
POST   /api/content           Save new content piece
GET    /api/content/:id       Get single piece
PATCH  /api/content/:id       Update title/brand profile
DELETE /api/content/:id       Delete
```

### AI Repurpose
```
POST   /api/repurpose                  Generate outputs (AI rate limited)
GET    /api/repurpose/outputs          List outputs (filterable by platform)
GET    /api/repurpose/outputs/:id      Single output
PATCH  /api/repurpose/outputs/:id      Favorite / schedule
DELETE /api/repurpose/outputs/:id      Delete
```

### Brand Voice
```
GET    /api/brand             List profiles
POST   /api/brand             Create profile
GET    /api/brand/:id         Get profile
PUT    /api/brand/:id         Update profile
DELETE /api/brand/:id         Delete profile
```

---

## Output Formats

| Platform       | Description                                |
|----------------|--------------------------------------------|
| LinkedIn Post  | 150-300 words, hook + hashtags + CTA       |
| Twitter Thread | 5-8 tweets, each under 280 chars           |
| Newsletter     | Subject line + full email body             |
| Blog Summary   | 100-180 word SEO intro paragraph           |
| Hook / Opener  | 5 hooks using different copywriting techniques |

---

## Plan Limits

| Plan   | Price | Monthly Repurposes |
|--------|-------|--------------------|
| Free   | $0    | 10                 |
| Pro    | $19   | 100                |
| Agency | $49   | Unlimited          |

---

## Environment Variables

### backend/.env
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/repurify
JWT_SECRET=your_32_char_minimum_secret_key
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=AIza...
GEMINI_MODEL=gemini-1.5-flash
AI_RATE_LIMIT_MAX=20
FRONTEND_URL=http://localhost:3000
```

### frontend/.env.local
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_FIREBASE_API_KEY=...
REACT_APP_FIREBASE_AUTH_DOMAIN=...
REACT_APP_FIREBASE_PROJECT_ID=...
```

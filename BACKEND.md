# CineSphere — Backend Architecture

> Next.js 16 API Routes + Drizzle ORM + PostgreSQL + Clerk Auth + UploadThing + TMDB

---

## 1. Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| **Runtime** | Next.js 16 API Routes (serverless) | Collocated with frontend; zero infra |
| **Database** | PostgreSQL (Neon / local) | Reliable, relational, good serverless support |
| **ORM** | Drizzle | Type-safe, raw-SQL-like, lean, serverless-friendly |
| **Auth** | Clerk | Webhook-driven user lifecycle; browse-first pattern supported via middleware |
| **File Upload** | UploadThing | Free tier, built-in CDN, Next.js route handler integration |
| **Validation** | Zod | Schema validation for request bodies, shared types |
| **Movie Data** | TMDB API (direct client call with `NEXT_PUBLIC_TMDB_API_KEY`) | No backend proxy needed; user explicitly chose client-side calls |
| **Images** | Next.js Image + `/api/tmdb/image` proxy | TMDB blocks hotlinking; proxy rewrites Referer header |

---

## 2. Project Layout

```
app/api/
├── auth/
│   └── webhooks/
│       └── clerk/route.ts        ← POST — sync user lifecycle
├── movies/
│   ├── route.ts                  ← GET — list (trending/popular/search)
│   └── [id]/
│       └── route.ts              ← GET — movie detail (TMDB + local cache)
├── reviews/
│   ├── route.ts                  ← GET/POST — list/create
│   └── [id]/
│       └── route.ts              ← GET/PATCH/DELETE
├── watchlist/
│   └── route.ts                  ← GET/POST/DELETE
├── diary/
│   └── route.ts                  ← GET/POST
├── social/
│   ├── follow/route.ts           ← POST/DELETE
│   └── like/route.ts             ← POST/DELETE
├── notifications/
│   └── route.ts                  ← GET/PATCH
├── upload/
│   └── route.ts                  ← POST — UploadThing handler
├── tmdb/
│   └── image/route.ts            ← GET — image proxy (Referer rewrite)
└── users/
    ├── [username]/route.ts       ← GET — public profile
    └── me/route.ts               ← GET/PATCH — own profile

lib/
├── db/
│   ├── index.ts                  ← Drizzle client instance
│   └── schema.ts                 ← All table definitions
├── auth/
│   ├── clerk.ts                  ← getAuth() helper + webhook verification
│   └── middleware.ts             ← Route protection helpers
├── api/
│   ├── response.ts              ← success/error response helpers
│   └── pagination.ts            ← Cursor + page-based pagination
├── validation/
│   └── schemas.ts               ← Zod schemas for request bodies
├── tmdb/
│   ├── client.ts                ← TMDB API client (client-side)
│   └── types.ts                 ← TMDB response types
```

---

## 3. Data Models (Phase 1)

### 3.1 Entity Relationship

```
User ──1:N──> Review
User ──1:N──> WatchlistItem
User ──1:N──> DiaryEntry
User ──1:N──> Follow (as follower)
User ──1:N──> Follow (as following)
User ──1:N──> Like
User ──1:N──> Comment
User ──1:N──> Notification (recipient)
User ──1:N──> Notification (sender)

Movie ──1:N──> Review
Movie ──1:N──> WatchlistItem
Movie ──1:N──> DiaryEntry

Review ──1:N──> Comment
Review ──1:N──> Like (polymorphic)
```

### 3.2 Table Definitions

See `lib/db/schema.ts` for the full Drizzle schema.

**users** — Synced from Clerk via webhook
| Column | Type | Notes |
|--------|------|-------|
| id | text PK | Clerk user ID |
| username | text unique | Set on first webhook |
| displayName | text | |
| bio | text? | |
| avatarUrl | text? | |
| bannerUrl | text? | |
| isCreator | boolean | Default false |
| email | text | |
| createdAt | timestamp | |
| updatedAt | timestamp | |

**movies** — Cached from TMDB on first view
| Column | Type | Notes |
|--------|------|-------|
| id | integer PK | TMDB movie ID |
| title | text | |
| overview | text | |
| posterPath | text? | |
| backdropPath | text? | |
| releaseDate | text | |
| voteAverage | real | |
| runtime | integer | |
| genres | jsonb | Array of {id, name} |
| createdAt | timestamp | |
| updatedAt | timestamp | |

**reviews**
| Column | Type | Notes |
|--------|------|-------|
| id | text PK | `cuid()` |
| userId | text FK | references users(id) |
| movieId | integer FK | references movies(id) |
| content | text | |
| rating | integer | 1–5 |
| likes | integer | Denormalized count |
| createdAt | timestamp | |
| updatedAt | timestamp | |

**watchlist_items**
| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| userId | text FK | |
| movieId | integer FK | |
| notes | text? | |
| createdAt | timestamp | |
| Unique | (userId, movieId) | |

**diary_entries**
| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| userId | text FK | |
| movieId | integer FK | |
| rating | integer? | 1–5 |
| review | text? | |
| watchedAt | date | |
| createdAt | timestamp | |

**follows**
| Column | Type | Notes |
|--------|------|-------|
| followerId | text FK | |
| followingId | text FK | |
| createdAt | timestamp | |
| PK | (followerId, followingId) | |

**likes**
| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| userId | text FK | |
| targetType | text | 'review' \| 'comment' |
| targetId | text | ID of the liked entity |
| createdAt | timestamp | |
| Unique | (userId, targetType, targetId) | |

**comments**
| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| userId | text FK | |
| reviewId | text FK? | |
| parentId | text? | Self-referencing for nesting |
| content | text | |
| createdAt | timestamp | |
| updatedAt | timestamp | |

**notifications**
| Column | Type | Notes |
|--------|------|-------|
| id | text PK | |
| userId | text FK | Recipient |
| senderId | text FK? | Actor |
| type | text | 'like' \| 'follow' \| 'comment' \| 'review' |
| title | text | |
| message | text? | |
| link | text? | Deep link to content |
| isRead | boolean | Default false |
| createdAt | timestamp | |

---

## 4. API Endpoints (Phase 1)

### 4.1 Movies

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/movies` | No | Trending movies (from TMDB, cached locally) |
| GET | `/api/movies?query=` | No | Search movies (TMDB) |
| GET | `/api/movies?genre=` | No | Filter by genre |
| GET | `/api/movies/[id]` | No | Movie detail (TMDB, cached) |

Movies are fetched from TMDB on first request and cached in PostgreSQL. Subsequent reads use the cache with a TTL.

### 4.2 Reviews

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/reviews` | No | List reviews (cursor pagination, filterable by movie/user) |
| POST | `/api/reviews` | Yes | Create review |
| GET | `/api/reviews/[id]` | No | Single review |
| PATCH | `/api/reviews/[id]` | Yes | Update own review |
| DELETE | `/api/reviews/[id]` | Yes | Delete own review |

### 4.3 Watchlist

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/watchlist` | Yes | List watchlist (cursor pagination) |
| POST | `/api/watchlist` | Yes | Add movie to watchlist |
| DELETE | `/api/watchlist?id=` | Yes | Remove from watchlist |

### 4.4 Diary

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/diary` | Yes | List diary entries (cursor pagination) |
| POST | `/api/diary` | Yes | Log a watched movie |

### 4.5 Social

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/social/follow` | Yes | Follow a user |
| DELETE | `/api/social/follow` | Yes | Unfollow |
| POST | `/api/social/like` | Yes | Like a review/comment |
| DELETE | `/api/social/like` | Yes | Unlike |

### 4.6 Notifications

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/notifications` | Yes | List notifications (cursor pagination) |
| PATCH | `/api/notifications` | Yes | Mark all as read |
| PATCH | `/api/notifications/[id]` | Yes | Mark single as read |

### 4.7 Users

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/users/me` | Yes | Current user profile |
| PATCH | `/api/users/me` | Yes | Update profile |
| GET | `/api/users/[username]` | No | Public profile |

### 4.8 Upload

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/upload` | Yes | UploadThing handler |

### 4.9 Auth Webhook

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/webhooks/clerk` | Webhook secret | Sync user create/update/delete from Clerk |

### 4.10 TMDB Image Proxy

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/tmdb/image?path=` | No | Proxies TMDB images with correct Referer header |

---

## 5. Authentication Flow

```
┌─────────────┐      ┌──────────────────┐      ┌──────────────┐
│   Browser    │─────>│  Next.js Route   │─────>│  Drizzle DB  │
│  (Clerk SDK) │<─────│  (clerkClient    │<─────│              │
└─────────────┘      │   .users        │      └──────────────┘
                      │   .getUserList())│
                      └──────────────────┘
```

1. **Client**: Clerk SDK handles login/session. Next.js middleware attaches session to request.
2. **API Routes**: Use `auth()` from `@clerk/nextjs` to get session. Guard routes with `requireAuth()`.
3. **User Sync**: Clerk webhook (`user.created`, `user.updated`, `user.deleted`) keeps local `users` table in sync.
4. **Browse-first**: API routes for public data (movies, reviews list, user profiles) are unauthenticated. Interactive actions (create, like, follow) require auth.

---

## 6. Error Handling

All API responses follow a consistent envelope:

```typescript
// Success
{ data: T }

// Error
{ error: string; details?: unknown }

// Paginated
{ data: T[]; cursor?: string | null; hasMore: boolean }
// or
{ data: T[]; page: number; totalPages: number; total: number }
```

HTTP status codes:
- `200` — Success
- `201` — Created
- `400` — Validation error (bad request body)
- `401` — Unauthenticated
- `403` — Unauthorized (not your resource)
- `404` — Not found
- `409` — Conflict (duplicate follow, already liked)
- `429` — Rate limited
- `500` — Server error

---

## 7. Environment Variables

```env
# Database
DATABASE_URL=postgres://user:pass@host/db

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
CLERK_WEBHOOK_SECRET=whsec_...

# TMDB
NEXT_PUBLIC_TMDB_API_KEY=...

# UploadThing
UPLOADTHING_SECRET=sk_...
UPLOADTHING_APP_ID=...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 8. Development

```bash
# Start PostgreSQL (Docker)
docker run --name cinesphere-pg -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=cinesphere -p 5432:5432 -d postgres:16

# Push schema to database
pnpm db:push

# Open Drizzle Studio
pnpm db:studio

# Run dev server
pnpm dev
```

### Package Scripts

```json
{
  "db:generate": "drizzle-kit generate",
  "db:push": "drizzle-kit push",
  "db:migrate": "drizzle-kit migrate",
  "db:studio": "drizzle-kit studio"
}
```

# PoeHub — Project Map

Next.js 16 App Router project. Backend and frontend share one codebase; route handlers under `app/api/` are the backend, everything else under `app/` is the frontend. Data is persisted in Supabase (Postgres).

## Frontend — `app/` (pages, components, styles)

React Server/Client Components rendered by the Next.js App Router. Every `page.js` is a route the user can visit.

| File | Route | Purpose |
|---|---|---|
| `app/layout.js` | — | Root HTML shell, global font, mounts `<Navbar>` |
| `app/page.js` | `/` | Home feed (ranked posts list) |
| `app/globals.css` | — | Global styles / Tailwind layer |
| `app/components/Navbar.js` | — | Top nav: links, unread badge, session state |
| `app/login/page.js` | `/login` | Login form, calls `POST /api/auth/login` |
| `app/signup/page.js` | `/signup` | Signup form, calls `POST /api/auth/signup` |
| `app/posts/new/page.js` | `/posts/new` | New post composer (caption + photo upload) |
| `app/posts/[id]/page.js` | `/posts/:id` | Post detail view with comments and like button |
| `app/profile/[username]/page.js` | `/profile/:username` | Public user profile and their posts |
| `app/notifications/page.js` | `/notifications` | Likes/comments feed for the current user |

## Backend API — `app/api/` (route handlers)

Server-only. Each `route.js` exports `GET` / `POST` / `DELETE` handlers. All use `getSession()` from `utils/session.js` for auth and call the model layer for data.

### Auth — `app/api/auth/`

| Handler | Method | What it does |
|---|---|---|
| `auth/signup/route.js` | `POST` | Validates input, `User.create`, sets session cookie |
| `auth/login/route.js` | `POST` | `User.verify`, sets session cookie |
| `auth/logout/route.js` | `POST` | Clears session cookie |
| `auth/me/route.js` | `GET` | Returns current session payload (or `null`) |

### Posts — `app/api/posts/`

| Handler | Method | What it does |
|---|---|---|
| `posts/route.js` | `GET` | Ranked feed (`Post.rankedFeed`) with author attached |
| `posts/route.js` | `POST` | Creates a post; optional photo upload written to `public/uploads/` |
| `posts/[id]/route.js` | `GET` | Single post + its comments |
| `posts/[id]/route.js` | `DELETE` | Deletes own post |
| `posts/[id]/like/route.js` | `POST` | Toggles like; emits a `like` notification to the author |
| `posts/[id]/comments/route.js` | `POST` | Adds a comment; emits a `comment` notification to the author |

### Users — `app/api/users/`

| Handler | Method | What it does |
|---|---|---|
| `users/[username]/route.js` | `GET` | Public user view + that user's posts |

### Notifications — `app/api/notifications/`

| Handler | Method | What it does |
|---|---|---|
| `notifications/route.js` | `GET` | List notifications + unread count for current user |
| `notifications/read-all/route.js` | `POST` | Marks all current-user notifications as read |
| `notifications/unread-count/route.js` | `GET` | Just the unread count (used by Navbar badge) |

## Data layer — `models/`

Async modules that wrap the Supabase client. Row keys are mapped from snake_case (Postgres) to camelCase (JS).

| File | Tables touched | Exports |
|---|---|---|
| `models/userModel.js` | `users` | `all`, `findById`, `findByUsername`, `create`, `verify`, `publicView`, `displayName` |
| `models/postModel.js` | `posts`, `post_likes`, `comments` (join) | `all`, `findById`, `findByUser`, `create`, `update`, `remove`, `toggleLike`, `rankedFeed` |
| `models/commentModel.js` | `comments` | `all`, `findByPost`, `findByUser`, `create`, `remove` |
| `models/notificationModel.js` | `notifications` | `all`, `forUser`, `unreadCount`, `create`, `markAllRead` |

## Shared utilities — `utils/`

| File | Purpose |
|---|---|
| `utils/supabase.js` | Exports a singleton Supabase client (uses `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`) |
| `utils/session.js` | Cookie-based session: `getSession`, `setSession`, `clearSession` |
| `utils/helpers.js` | Presentation helpers: `displayName`, `timeAgo`, `avatarInitial` |

## Database — `supabase/`

| File | Purpose |
|---|---|
| `supabase/config.toml` | Supabase CLI project config (project id, local ports) |
| `supabase/migrations/20260420000000_init_schema.sql` | Schema: `users`, `posts`, `post_likes`, `comments`, `notifications` + `posts_with_counts` view + RLS policies |
| `supabase/seed.sql` | Sample rows (3 users, 1 post, 2 comments, 3 notifications) |

## Config and assets

| File / dir | Purpose |
|---|---|
| `package.json` | Scripts (`dev`, `build`, `start`, `lint`) and deps |
| `next.config.mjs` | Next.js config |
| `jsconfig.json` | Path aliases (`@/...` → project root) |
| `eslint.config.mjs` | ESLint config |
| `.env.local.example` | Template for Supabase env vars |
| `public/uploads/` | Post photo uploads (written by `POST /api/posts`) |

## Request flow cheat sheet

```
Browser page (app/**/page.js)
        │  fetch('/api/...')
        ▼
Route handler (app/api/**/route.js)
        │  getSession() → cookie-based auth
        │  Model.xxx()  → async
        ▼
Model (models/*.js)
        │  supabase.from('...').select/insert/update/delete
        ▼
Supabase Postgres (schema in supabase/migrations/)
```

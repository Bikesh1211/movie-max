# CineSphere — Domain Glossary

## Product

- **CineSphere**: A premium streaming platform focused exclusively on Movies and TV Shows. A dedicated OTT destination for browsing, discovering, watching, and resuming content — with a clean, cinematic interface. Reviews and ratings provide community texture without social-platform clutter.

## Brand

- **Visual Identity**: Dark-first, cinematic, artwork-led. Full-bleed billboards, dense hover-expand rows, no side rail. The layout follows mainstream OTT convention; the name, wordmark and palette are CineLinq's own — no third-party marks are reproduced.
- **Primary Color**: Red (`--cine-accent`, `#d91f2d`) for interactive elements, active states and focus. Gold (`--cine-gold`) is reserved exclusively for ratings.
- **Typography**: Serif display (headings, titles) + Inter sans-serif (body, UI).

## Content Model

- **Movie**: A film entity with TMDB-backed metadata (title, description, release date, runtime, genres, cast, crew, ratings, posters, backdrops, trailers, streaming availability).
- **TV Show**: A television series with TMDB-backed metadata (title, overview, seasons, episodes, genres, cast, crew, ratings, status, networks, streaming availability).
- **Season**: A numbered season of a TV Show. Contains multiple Episodes. Has a name, overview, poster, air date, and episode count.
- **Episode**: A single episode within a Season. Has a title, overview, still thumbnail, runtime, air date, rating, and episode number.

## Navigation

- **Primary Navigation**: Fixed top header (`components/layout/TopNav.tsx`), transparent over the billboard and solid past 64px of scroll. Items: Home, TV Shows, Movies, New & Popular, My List. Right side: expanding search, notifications, profile menu.
- **Primary Navigation (mobile)**: Same header with a burger that opens a drawer of the same links.
- **Header clearance**: The shell pads every route by `--cine-header-height`. Pages leading with a full-bleed hero opt out with `.cine-full-bleed`.
- **Guest navigation**: No My List; a Sign In button replaces the profile menu.
- **Only streaming-relevant sections survive**: No social tabs (friends, messages, notifications, create, reels) in navigation.

## Streaming

- **Stream Source**: Third-party free embed aggregators (2Embed, SuperEmbed, VidLink, VidSrc, Embed.su, MultiEmbed). Not licensed streaming. The UI presents as a premium OTT experience regardless of source.
- **Stream Player**: Full-viewport video player (`components/streaming/StreamPlayer.tsx`). Opening covers the whole screen and requests browser fullscreen; the request needs a user gesture, so it is attempted but never depended on. Supports movie and TV. Configurable provider chain via `lib/streaming/config.ts`.
- **Provider Chain**: Default: 2Embed → SuperEmbed → VidLink → VidSrc → Embed.su → MultiEmbed. Configurable via `NEXT_PUBLIC_STREAMING_FALLBACK_ORDER` env var. Custom provider via `NEXT_PUBLIC_STREAMING_CUSTOM_URL`.
- **Auto-fallback**: If the current provider doesn't load within 8 seconds, automatically tries the next provider and shows a "Source unavailable" toast (source can be changed from the dropdown in the player chrome). If all fail, shows "All sources unavailable" with a Retry button.
- **Manual Provider Switcher**: Dropdown in the player top-left to manually switch between available streaming sources.
- **Preconnect**: Streaming domains preconnected via `<link rel="preconnect">` for faster iframe load.
- **TMDB Watch Providers**: Flatrate providers from TMDB's `/watch/providers` endpoint surfaced as action chips in the hero area and as logos in the Overview tab.

## UI Architecture (Detail Pages)

- **Detail Hero** (`components/detail/DetailHero.tsx`): Full-bleed backdrop running under the floating header, with title, match/year/certification/runtime, and the primary actions (Play, My List, Like, Share).
- **Detail Facts** (`components/detail/DetailFacts.tsx`): Two-column block under the hero — synopsis left, cast/genres/director/studio right. Collapses to one column below 62em.
- **Episode List** (`components/tv/EpisodeList.tsx`): Season control plus episode rows. Season control adapts — pills up to five seasons, a dropdown beyond. A filter field appears on seasons of twelve or more episodes. Rows show number, still, title, runtime, synopsis and air date; unaired episodes are disabled rather than hidden.
- **Episodes Section**: The page-level wrapper around Episode List on TV detail pages.
- **In-player episode drawer**: The same Episode List, in compact form, slid in from the right of the player so episodes can be switched without leaving playback.
- **Player chrome**: Auto-hides after three seconds of pointer stillness. Top: back, title, `S2:E4 · Episode Title`. Bottom: prev/next episode, Episodes, source switcher, fullscreen. Keys — Esc close, `f` fullscreen, ←/→ episode.

## Content Discovery (Home Page)

- **Hero Banner**: Full-bleed cinematic hero showcasing featured/trending content. Auto-rotating or manually navigable. Large backdrop + title + play button.
- **Continue Watching**: Horizontal scroll row of movies and TV episodes the user has started but not finished. Shows progress bar, resume button, and time remaining.
- **Trending Movies**: TMDB trending movies for the day/week.
- **Trending TV**: TMDB trending TV shows for the day/week.
- **New Releases**: Recently released movies (TMDB now_playing).
- **Top Rated**: TMDB top-rated movies.
- **Because You Watched**: Personalized recommendations based on user's watch history.
- **Popular Actors**: Horizontal scroll of popular TMDB persons with their known-for works.
- **Upcoming Releases**: Soon-to-be-released movies with countdown.
- **Genre Collections**: Curated rows by genre (Action, Comedy, Drama, etc.).
- **Editor's Picks**: Curated selection (can be TMDB popular or manually curated).
- **Recommended For You**: TMDB-based personalized recommendations.

## Video Universe

- **Movie Video Universe**: A "Videos" section on the movie detail page showing a compact grid of TMDB-sourced YouTube videos, categorized by type (Trailers, Behind the Scenes, Interviews, Featurettes, Clips, etc.).
- **Video Source**: All videos from TMDB's `/movie/{id}/videos` endpoint (YouTube only).
- **Video Player**: Clicking a video card opens a full-width modal with YouTube embed iframe.
- **Video Categorization**: TMDB's raw `type` field mapped to display-friendly categories.

## Media Universe

- **Movie Media**: A "Media" section on movie and TV detail pages showing a compact grid of posters and backdrops from TMDB's `/images` endpoints.
- **Image Viewer**: Clicking an image opens a full-viewport modal with original-resolution image.

## User Library

- **Watchlist**: User-curated collection of saved movies and TV shows. "Want to Watch" default folder.
- **Favorites**: Liked movies and TV shows.
- **History**: Chronological log of watched movies and TV episodes with date, rating, progress.
- **Ratings**: User's 1-5 star ratings on movies and TV shows.
- **Reviews**: User-generated critique with optional star rating. Supports text content. Attaches TMDB trailer.

## Person

- **Person**: A TMDB person entity — actor, director, writer, etc. Not restricted to acting roles.
- **Person Profile Page** (`/person/[id]`): Layout — Hero (photo, name, birth/death info) → Known For (horizontal carousel) → Biography → Filmography (All / Acting / Crew tabs) → Collaborations → Social Links → Photos gallery.

## Discovery

- **Browse Movies**: `/movies` — TMDB-powered movie catalog with genre/certification/sort filters.
- **Browse TV**: `/tv` — TMDB-powered TV show catalog with genre/sort filters.
- **Search**: `/search` — TMDB-powered search across Movies, TV Shows, and People. Instant suggestions, keyboard navigation, recent searches.
- **Discover by Genre**: `/genres/[id]` — movies and TV filtered by specific genre.
- **Collections**: `/collections/[id]` — TMDB movie collections (trilogies, franchises).
- **Studios**: `/studios/[id]` — movies by production company.
- **Upcoming**: `/upcoming` — soon-to-be-released movies with countdown and details.

## Watch Party

- **Watch Party**: A synchronized group viewing session where users watch a movie or TV show together. Host creates the party from a detail page, invites friends, and participants watch via the shared StreamPlayer on a dedicated `/watch-party/[id]` page.
- **Party States**: `active` (streaming), `paused` (stopped but not ended), `ended` (finished, read-only).
- **Party Sync**: Host-led synchronization via Supabase Realtime broadcast channels.
- **Party Chat**: Free-text group chat persisted in `party_messages` table.
- **Supabase Realtime**: Ephemeral real-time layer for sync events and presence tracking.

## Recommendations

- **Content-Based Filtering**: Algorithm analyzing user's watched history (highly-rated movies) to build a taste profile and score TMDB candidates across genre overlap (50%), TMDB rating (30%), and popularity (20%).
- **TMDB Similar Movies**: TMDB's hybrid algorithm finding related movies by genre, keywords, cast/crew, and co-viewing patterns.
- **Taste Profile**: User's personal preference model built from highly-rated entries. Contains preferred genre IDs and per-genre average ratings.
- **Taste Profile page** (`/recommend`): Two tabs — Search a Movie (similarity) and By Mood (content-based filtering). Rebranded as "Recommendations" in streaming context.

## Reviews

- **Display**: Split format — short reviews (<200 chars) get compact cards with star rating + excerpt; long-form reviews get rich cards with backdrop background.
- **Interaction**: Inline expand — any review can be expanded in-feed without navigating away.
- **Review creation**: From movie/TV detail page. Star rating + optional text. No separate "Create" page — streamlines to the content.

## Technology

- **Framework**: Next.js 16 + React 19
- **Styling**: Tailwind CSS v4 + Mantine UI v9 (via `tailwind-preset-mantine`)
- **Language**: TypeScript (strict mode)
- **Package Manager**: pnpm
- **Database**: PostgreSQL via Drizzle ORM
- **Authentication**: Clerk (guest-first, sign-in prompted for interactive actions)
- **Data Source**: TMDB (all metadata, images, videos)

## Theme

- **Default**: Dark mode (dark-first identity).
- **Light mode**: Supported via system-follow with manual override.
- **Toggle location**: Left sidebar (desktop) / Profile tab settings (mobile).

## Motion & Animation

- **Page transitions**: Cinematic crossfades/slides.
- **Micro-interactions**: Spring animations on like, bookmark, rate, review actions.
- **Loading states**: Skeleton screens with shimmer for content loading.
- **Poster scaling**: Smooth scale-up on hover.
- **Card lift**: Subtle elevation on hover.
- **Accessibility**: Respects `prefers-reduced-motion`.

## Guest & Auth

- **Guest-first**: App loads as guest by default. All browse/discover/read-only content is public.
- **Public routes**: Home, Movies, TV, Movie/TV detail, Person, Search, Genres, Collections, Studios, Upcoming.
- **Auth-required routes**: Library (watchlist/history), Profile, Watch Party create/join, Reviews (write), Ratings.
- **API auth strategy**: Middleware protects page routes. API routes use per-handler `requireAuth()` — GET reads pass through for guests, POST/PUT/DELETE mutations return 401 if unauthenticated.
- **Sign-in modal**: A shared `SignInModal` component wraps Clerk's `<SignIn>` in an overlay.
- **Guest home**: Global Trending/Popular content rows. "Sign in to personalize" prompt. No personalized sections (Continue Watching, Because You Watched).

## Removed Features

The following features from the previous social-platform iteration are removed in the streaming pivot:
- **Battles** — pairwise movie voting competitions.
- **Predictions** — forecasting movie performance metrics.
- **Reels** — short-form video feed (TMDB trailers + user uploads).
- **Clips** — curated video clips.
- **Messages** — 1:1 direct messaging and conversations.
- **Friends** — follow/follower relationship management.
- **Communities** — user-created themed groups.
- **Posts / Discussions** — text-forward community posts.
- **Movie Quotes** — pre-existing dialogue quote cards.
- **Surfer** — infinite scroll movie exploration.
- **Create** — central content creation hub.
- **Home Feed** — personalized social activity feed. Replaced by content-discovery home page.

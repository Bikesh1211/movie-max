# CineSphere — Domain Glossary

## Brand

- **Visual Identity**: Hybrid — dark-first foundation with vibrant gradient accents (purple → pink → orange). Cinema gravity + social energy. Dark mode primary, light mode secondary.
- **Primary Color**: Purple-forward palette. Interactive elements, links, active states use violet range.
- **Typography**: Serif display (headings, titles) + Inter sans-serif (body, UI).

## Navigation

- **Primary Navigation (mobile)**: Grounded bottom bar — ☰ | Home | Clips | Create | Messages | Search | Profile. Menu button slides open the full sidebar drawer with all navigation links (Discover, Social, Library groups) — same as desktop. Labels hidden, icons-only with active color state.
- **Guest mobile nav**: Bottom bar shows ☰ | Home | Search | Reels | Reviews | Sign In. Clips, Create, Messages, and Profile tabs are hidden. The drawer shows only public navigation items + Sign In / Sign Up CTAs.
- **Authenticated mobile nav**: Full bottom bar as above. Profile tab replaces Sign In.
- **Create (+)**: Center tab in the bottom nav bar for posting reviews, reels, and content. Hidden for guests.
- **Desktop Navigation**: Left sidebar (collapsible — icon-only collapsed, expanded with labels). Items grouped: Discover (Home, Search, Movies, TV Shows, Trailers, Clips, Reviews, Upcoming, Recommend Movie), Social (Friends, Messages, Notifications), Library, Profile.
- **Guest desktop sidebar**: Shows only Discover group + Sign In / Sign Up CTAs at bottom. Social, Library, and Profile groups are hidden.
- **Authenticated desktop sidebar**: Full sidebar as currently designed.

## Notifications

- **UI**: Simple feed grouped by time (Today, This Week, Earlier). Each item: icon/avatar + message + timestamp.
- **Navigation**: Tapping a notification navigates to the relevant content (review, reel, profile, etc.).
- **Badge**: Count on the Notifications tab icon.
- **No sub-tabs** — single chronological stream.

## Onboarding & Auth

- **Guest-first**: The app loads as guest by default. All browse/discover/read-only content is public.
- **Public routes** (guest-accessible): Home (`/`), Movies (`/movies`), TV (`/tv`), Movie/TV detail pages (`/movies/[id]`, `/tv/[id]`), Person pages (`/person/[id]`), Search (`/search`), Reels (`/reels`), Reviews feed (`/reviews`), Quotes (`/quotes`), Predictions (`/predictions`), Media galleries, Videos pages.
- **Auth-required routes** (middleware redirects to login): Library (watchlist/diary/collections), Profile, Friends, Messages, Notifications, Create (review/reel/post), Battles, Watch Party, Clips, Surfer.
- **API auth strategy**: Middleware protects page routes. API routes use per-handler `requireAuth()` — GET/read operations pass through for guests, POST/PUT/DELETE mutations return 401 if unauthenticated.
- **Login prompt**: Interactive actions (like, comment, review, add to watchlist, follow) prompt guest users to sign in via an inline modal overlay (<SignIn> component) with `redirect_url` set to the current page. No full-page redirect.
- **Guest identity**: No anonymous/guest user record is created. Guests have no `userId` at the data layer. All read operations work without a userId. Mutations require authentication.
- **Sign-in modal**: A shared `SignInModal` component wraps Clerk's `<SignIn>` in an overlay. Used everywhere an interactive action is triggered by a guest — navigation tabs, like/review/watchlist buttons, etc. Sets `redirect_url` to the current page so the user returns after signing in.
- **Guest home feed**: Instead of the personalized For You feed, guests see a global Trending / Popular feed — recent reviews from all users, trending movies, popular reels, and community activity. A prominent "Sign in to personalize your feed" banner is shown at the top of the feed section. Personalized sections (Continue Watching, Because You Watched, Trending Among Friends) are omitted for guests.
- **Guest feed API**: `/api/feed` remains public (no auth). When `userId` is absent, the handler returns global community data. When `userId` is present, it returns personalized sections.
- **Post-auth redirect**: After login, users are returned to the page they originally requested.
- **Registration**: Available at `/auth/register`. After signup, new users are redirected to `/onboarding`.
- **Onboarding guard**: The main layout (`(main)/layout.tsx`) checks `onboarding_completed_at` on every page load. If null, the user is redirected to `/onboarding`. Only applies to authenticated users — guests skip the guard.
- **Onboarding flow**: 3-step wizard at `/onboarding` — (1) pick favorite TMDB genres, (2) follow suggested users (ordered by follower count), (3) search a movie → add to watchlist or write a quick review (skippable). On completion, genres are saved to `user_preferences` and `onboarding_completed_at` is set.

## Motion & Animation

- **Page transitions**: Cinematic crossfades/slides — content transitions feel like a film reel turning.
- **Micro-interactions**: Expressive spring animations on like, bookmark, rate, review post actions.
- **Loading states**: Skeleton screens with shimmer for content loading.
- **Accessibility**: Respects `prefers-reduced-motion`.

## Theme

- **Default**: Dark mode (dark-first identity).
- **Light mode**: Supported via system-follow with manual override.
- **Toggle location**: Bottom of left sidebar (desktop) / Profile tab settings (mobile).

## Communities

- **No dedicated tab**. Communities are discoverable via: search, recommendations in the Home Feed's "For You" tab, and contextual suggestions on Movie Details pages.
- **Pinned communities**: Users can pin favorite communities to their Profile for quick access.

## Library (Watchlist & Diary)

- **Single page, tabbed**: "My Library" with tabs — Watchlist | Diary | Collections.
- **Watchlist**: Saved movies in grid/collection view. Default "Want to Watch" folder.
- **Diary**: Chronological log of watched movies with date, rating, mood, rewatch count.
- **Collections**: User-created themed folders (e.g., "Best of Nolan", "Horror Marathon").

## Reviews

- **Display**: Split format — short reviews (<200 chars) get compact cards with star rating + excerpt; long-form reviews get rich cards with backdrop background and inline media.
- **Interaction**: Inline expand — any review can be expanded in-feed without navigating away.

## Content Creation

- **Trigger**: Central "+" button in bottom tab bar (mobile) / sidebar (desktop).
- **Flow**: Action sheet with options: Write Review | Upload Reel | Create Post | Start Discussion.

## Search

- **Primary UI**: Dedicated Search page (tab in bottom nav) with categorized tabbed results: Movies | People | Reviews | Reels.
- **Desktop Quick Access**: Search bar in the left sidebar for instant access without navigating to the Search tab.
- **Features**: Recent searches, trending searches, advanced filters per category.

## Profile Page

- **Layout**: Grid-first with tabs. Banner image → avatar + stats (followers, reviews, watched, following) → bio/links → tabbed content (Posts | Reviews | Watchlist | Likes | [Analytics for creators]).
- **Verification**: Badge on creator/critic/studio profiles.

## Reels

- **Two-column layout (desktop)**: Left panel = short-form reels feed (vertical swipe navigation). Right panel = Discovery section comprising (a) collapsible movie search + personalized recommendations at top, (b) infinite auto-playing trailer feed at bottom.
- **Left panel video crop**: YouTube trailers are center-cropped (zoom-crop) to fill the available column area, preserving the immersive short-form feel.
- **Right panel collapsible**: The search+recommendations top section collapses via a chevron toggle, giving the trailer player more room. On collapse, the search bar stays visible in compact form.
- **Responsive**: Two columns on desktop (≥1024px). Mobile retains the current full-viewport single-column immersive reels layout. On mobile, the right panel's content (search, recommendations, trailer feed) is accessible via a bottom drawer — a drag-up handle at the bottom of the reels screen opens it without navigating away.
- **Independent playback**: The left panel's current reel and the right panel's trailer feed play independently — scrolling/swiping in one panel does not interrupt the other.
- **Auto-advance**: When a trailer finishes playing, the feed automatically scrolls to the next reel. No manual looping — each trailer plays once then advances.
- **Reel actions**: Each reel has Like (existing `likes` table, `targetType: "reel"`), Comment (existing `CommentsSheet` component), Share (Web Share API), and Save (adds movie to watchlist via existing `POST /api/watchlist`). All four are wired to real endpoints. A filled bookmark icon indicates the movie is already in the watchlist.
- **Mixed content**: The left panel feed mixes TMDB YouTube trailers (~70%) with user-uploaded reels (~30%) — review clips, fan edits, reactions. Each item shows a type badge (Trailer vs Reel).
- **Session freshness**: Each page load uses a random seed to offset the TMDB window, ensuring different trailers on every visit/refresh.
- **Infinite scroll with eviction**: Old reels are trimmed as new ones load (max 12 kept). Previously fetched data is removed — each scroll gives fresh content.
- **Right panel — Movie search**: TMDB-scoped movie search bar. Results display poster, title, rating, and a quick-action (view details / add to watchlist).
- **Right panel — Recommendations**: Personalized movie recommendations based on user history (watched, favorite genres, followed users' activity). Falls back to trending when no history exists. Tapping a recommendation's poster/play area plays its trailer in the bottom player. A "View details" link navigates to `/movies/[id]`.
- **Right panel — Infinite trailer feed**: Sequential autoplay of TMDB movie trailers in a dedicated player area. Muted by default. Queue starts from the top recommendation; clicking a search result or recommendation adds its trailer to the queue. Falls back to TMDB trending trailers when the queue is empty. Repeat prevention: 20-minute sliding time window — once a trailer plays, its `movieId` is blacklisted for 20 minutes before it can appear again. UI: card-over-video layout — player with overlaid poster + title + progress bar, and a compact "Up next" queue row below.

## Movie Details Page

- **Layout**: Staggered immersive. Full-bleed backdrop hero with parallax → floating poster + gradient overlay + title/metadata → horizontal carousel sections (Cast, Reviews, Similar Movies, Reels About This Movie) → collapsible to vertical sections on mobile.
- **Watch Now**: TMDB flatrate (subscription streaming) providers shown as action chips in the hero area — max 2 inline + "View all on TMDB" overflow link. Links to `https://www.themoviedb.org/movie/{id}/watch`. Also shown in the Overview tab "Where to Watch" section.
- **HD Badge**: Generic "HD" pill badge displayed in the hero top-badge row for all movies/shows.
- **Stream Player**: Modal-based video player with auto-fallback (8s timeout across configured providers), manual provider switcher dropdown, and season/episode picker for TV.
- **Movie Video Universe**: A dedicated "Videos" section on the movie detail page (between Facts and Reviews) showing a compact grid of the top 4–6 videos by type, with a "View all N videos" link to a dedicated page or modal showing the full categorized grid.

## Home Feed

- **Feed**: "For You" is the sole home feed — a personalized social activity feed showing actions from followed users (reviews, ratings, watchlist additions, posts, follows, likes, comments). Each activity card shows the user avatar, action type, movie info (poster + title), and interaction buttons (like, comment, share, save).
- **Top Bar**: A cinematic gradient greeting banner at the top of the page with time-based greeting ("Good morning/afternoon/evening", user's first name), today's date, and "What are you watching today?" subtitle. Below it, a featured trending movie spotlight card, an XP progress card (level, XP bar, 4 stat counters, earn-XP hints), top-genre taste pills, and 4 glossy quick-action cards (Write Review, Browse Movies, Find Friends, Start Battle).
- **Reels**: Removed from the home page. Now a standalone page at `/reels`, accessible only from the sidebar.
- **Content**: Mixed feed blending reviews, trailer posts, discussions, and social activity — structured as a unified vertical scroll.
- **Activity tracking**: User actions are logged to an `activity_events` table and queried by following-relationship. Activities include `review`, `watchlist_add`, `rating`, `post`, `follow`, `like_review`, `like_post`, and `comment`.
- **Video auto-play**: When a card enters the viewport, its video auto-plays muted. Tap to unmute. Pauses on scroll away.
- **Comment action**: Opens a bottom sheet / modal overlay with the comment thread and input.
- **Share action**: Invokes the native OS share sheet via Web Share API.

## Technology

- **Framework**: Next.js 16 + React 19
- **Styling**: Tailwind CSS v4 + Mantine UI v9 (via `tailwind-preset-mantine`)
- **Language**: TypeScript (strict mode)
- **Package Manager**: pnpm

## Product

- **CineSphere**: A movie-focused social media platform combining Instagram-style engagement with Letterboxd-style movie tracking and TikTok-style short-form video. Users discover, review, rate, and discuss movies within a social ecosystem.

## Core Concepts

- **Movie**: A film entity with TMDB-backed metadata (title, description, release date, runtime, genres, cast, crew, ratings, posters, backdrops, trailers, streaming availability).
- **Movie Diary**: A personal chronological log of movies the user has watched. Each entry records a movie, its rating (1–5 stars), a personal note, and the watched date. Entries are stored in `userMovieEntries` with `status="watched"`. The diary page at `/diary` shows entries grouped by month with a stats bar (total watched, this month, day streak) and a searchable "Add to Diary" modal.
- **Reel**: A short-form video in the reels feed — can be a TMDB YouTube trailer or a user-uploaded video clip (review, edit, reaction, meme, analysis). Shown in the left panel of the `/reels` page on desktop or as full-viewport feed on mobile. Each reel displays movie metadata (title, year, rating, genre tags) and action buttons (like, comment, share, save).
- **Upcoming**: A feed tab showing soon-to-be-released movies (via TMDB upcoming endpoint), enriched with full details (genres, runtime, status, countdown badge). Cards are horizontal layout with poster left and details right. Top 10 sorted by release date, with a "View All" link to the full `/movies` catalog.
- **Review**: User-generated critique of a movie, supports ratings (1-5 star), text content. Auto-attaches the reviewed movie's YouTube trailer from TMDB.
- **Feed Item**: A unified content unit in the home feed. Can be a Review, Reel, Trailer Post, Discussion, or Activity Event.
- **Activity Event**: A logged user action (review, rating, watchlist_add, post, follow, like, comment) that appears in the For You feed of followers. Stored in `activity_events` table with type, metadata JSON, and timestamp.
- **Popular Right Now**: Top section of the For You feed. Ranked list (1-5) of movies with the most user activity (reviews, diary entries, watchlist adds, ratings) in the past 24 hours. Each row shows rank badge, movie poster, title, and activity count.
- **For You feed**: Default homepage tab. Sections stacked vertically: Popular Right Now (rank list) → Trending Reviews (backdrop cards) → Continue Watching → Because You Watched → Trending Among Friends → Recent Activity (infinite scroll feed).
- **Trailer Post**: A standalone post type where a user selects a movie and picks a YouTube trailer (teaser, official, clip) to share with the community. Does not require a written review.
- **Discussion**: A text-forward community question or poll about movies. No rating. Encourages threaded commentary.
- **Feed**: Algorithmically or socially curated stream of content — supports Following, Explore, and Trending variants.
- **Watchlist**: User-curated collection of saved movies with optional folders/collections, shareable URLs, and diary integration.
- **Movie Diary**: Personal tracking of watched movies with date, rating, mood, rewatch count, theater flag, and notes.
- **Community**: User-created themed groups (genre, director, franchise, anime, discussion) with feed, moderators, pinned posts, events, and live discussions.
- **User Preference**: A key-value pair stored in `user_preferences` table (composite PK on `userId` + `key`). Used for user-configurable settings like `favorite_genres`. Stored as JSONB for type flexibility.
- **Conversation**: A persistent 1:1 thread between two users for movie recommendations. Stored in `conversations` table with sorted participant pair. Only movie recommendations are supported — free-text messages are disabled.
- **Conversation Message**: A single unit within a conversation. Always type `"movie"` (references a movie via `movieId`) with optional `content` text. Displays the poster, title, and a "View Movie" link. Stored in `conversation_messages` table chronologically.
- **Message Suggestion**: Pre-defined context chips (e.g., "Want to watch this together?", "Great movie!") shown above the movie search input. Selecting one sets the `content` field on the next sent movie recommendation.
- **Recommend**: The action of sharing a movie recommendation to a followed friend. Can be triggered from the movie detail page via a "Recommend" button or from the chat input by searching and selecting a movie inline.
- **Creator**: A user with a verified/public profile who produces content (reviews, reels, posts) and may access analytics, monetization, and brand collaboration features.

## Battle

- **Battle**: A themed container for one or more movie Matchups. Has a title, creator, optional expiry. Example: "Nolan vs Tarantino".
- **Matchup**: A single pairwise vote comparison between two movies within a Battle. Users must pick one movie (no skip/tie option).
- **Battle Vote**: A user's choice in a Matchup. Locked once cast — cannot be changed. One vote per user per Matchup.
- **Battle Results**: Hidden until the user votes. After voting (or on revisit if already voted), the percentage split between the two movies is shown as animated bars.
- **Battle Feed Event**: Creating a Battle generates an `activityEvent` that appears in followers' For You feed. Voting on a Matchup does **not** generate an activity event to avoid feed flooding.
- **Battle Page**: Dedicated browse page at `/battles` with tabs (Trending / New / Expired / Following). Detail at `/battles/[id]` shows matchups in a hybrid sequential-then-scrollable layout.
- **Battle Expiry**: Battles auto-close after 7 days by default (creator-configurable duration). Creator can manually close early. Closed battles are read-only with frozen results.
- **Battle Data Model**: Separate `battles` table (not an extension of `posts`). `battleMatchups` table holds pairs (movieA, movieB) with order. `battleVotes` table with unique constraint on (matchupId, userId).
- **Battle Comments**: Matchups support threaded comments via the existing polymorphic `comments` table (`targetType: "matchup"`).
- **Battle Likes**: Matchups support likes via the existing polymorphic `likes` table (`targetType: "matchup"`).
- **Battle Trending**: Scored by vote velocity (votes cast in the last 24 hours). Computed from `battleVotes.createdAt` with 30-second in-memory cache.
- **Movie Page Integration**: A "Versus" section on `/movies/[id]` showing active matchups involving this movie (horizontal scroll). Links to the relevant battle.
- **Battle Share**: Share action copies/shares the battle page URL (`/battles/[id]`). OG meta tags show the first matchup's movie posters side by side.
- **Battle Notification**: Creator gets notified when someone votes on their battle (one notification per voter, no duplicate spam). Voter does not get notified on battle creation or when others vote.

## Video Universe

- **Movie Video Universe**: A dedicated "Videos" section on the movie detail page (between Facts and Reviews) showing a compact grid of the top 6 TMDB-sourced YouTube videos, categorized by type (Trailers & Teasers, Behind the Scenes, Interviews, Featurettes, Clips & Scenes, Bloopers, Other). A "View all N videos" link leads to the dedicated page at `/movies/[id]/videos`, which shows all videos grouped by category.
- **Video Source**: All videos are sourced from TMDB's `/movie/{id}/videos` endpoint (YouTube only, filtered by `site === "YouTube"`). No second data source is used. TMDB covers: Trailers, Teasers, Behind the Scenes, Interviews, Featurettes, Clips, Bloopers, Opening Credits.
- **Video Player**: Clicking a video card opens a full-width modal with a YouTube embed iframe (`autoplay=1`, full controls, fullscreen enabled).
- **Video Categorization**: TMDB's raw `type` field is mapped to display-friendly category groups via `lib/video/helpers.ts`. Unknown types fall into "Other".

## Streaming

- **Stream Player**: Modal-based video player (`components/streaming/StreamPlayer.tsx`). Supports both movie and TV (season/episode picker). Configurable provider chain via `lib/streaming/config.ts`.

## Watch Party

- **Watch Party**: A synchronized group viewing session where users watch a movie or TV show together. Host creates the party from a movie/TV detail page, invites friends, and participants watch via the shared StreamPlayer on a dedicated `/watch-party/[id]` page.
- **Party States**: `active` (streaming), `paused` (stopped but not ended), `ended` (finished, read-only).
- **Party Sync**: Host-led synchronization. The host can broadcast sync events (play/pause/seek) via Supabase Realtime broadcast channels. Participants see the host's position reference and can manually sync. Frame-perfect sync is not guaranteed due to iframe embed constraints.
- **Party Chat**: Free-text group chat persisted in `party_messages` table, broadcast via Supabase Realtime for instant delivery. Separate from the 1:1 conversation system.
- **Party Participants**: Users invited to or joined in a party. Status lifecycle: `invited` → `joined` → `left`. Tracked in `watch_party_participants` table.
- **Supabase Realtime**: Used as the ephemeral real-time layer for sync events and presence tracking. Each party gets a dedicated channel (`watch-party:{partyId}`). A transitive dependency via `@supabase/supabase-js`. No additional infrastructure needed.
- **Provider Chain**: Default: VidSrc → Embed.su → 2Embed → MultiEmbed. Configurable via `NEXT_PUBLIC_STREAMING_FALLBACK_ORDER` env var. Custom provider via `NEXT_PUBLIC_STREAMING_CUSTOM_URL`.
- **Auto-fallback**: If the current provider doesn't load within 8 seconds, automatically tries the next provider in the chain. If all fail, shows "All sources unavailable" with a Retry button.
- **Manual Provider Switcher**: Dropdown in the player top-left to manually switch between available streaming sources.
- **Preconnect**: Streaming domains (vidsrc.to, 2embed.cc, multiembed.mov) are preconnected via `<link rel="preconnect">` in the root layout for faster iframe load.
- **TMDB Watch Providers**: Flatrate providers from TMDB's `/watch/providers` endpoint are surfaced as actionable "Watch on [Name]" chips in the hero area and as logos in the Overview tab.

## Media Universe

- **Movie Media**: A "Media" section on movie and TV detail pages (after Videos) showing a compact grid of posters and wallpapers (backdrops) sourced from TMDB's `/movie/{id}/images` and `/tv/{id}/images` endpoints. A "View all N images" link leads to the dedicated page at `/movies/[id]/media` or `/tv/[id]/media`, showing the full gallery grouped by type.
- **Media Source**: All images are sourced from TMDB (posters and backdrops only). No second data source is used.
- **Image Viewer**: Clicking an image opens a full-viewport modal with the original-resolution image.
- **Media Types**: TMDB provides `posters` (vertical 2:3 aspect) and `backdrops` (horizontal 16:9 aspect) arrays, each containing `file_path`, `width`, `height`, `aspect_ratio`, `vote_average`, `vote_count`.

## Person

- **Person**: A TMDB person entity — any individual credited in a movie or TV show (actor, director, writer, producer, composer, cinematographer, etc.). Not restricted to acting roles. Profiles serve all roles and display both movie and TV credits, sourced from TMDB's combined_credits endpoint.
- **Person Profile Page** (`/person/[id]`): Layout order — Hero (photo, name, birth/death info) → Quick Stats → Known For (horizontal carousel of popular credits) → Biography → Filmography (All / Acting / Crew tabs) → Collaborations (Co-Actors + Frequent Directors, computed server-side from top-20 credits, cached 24h) → Social Links (IMDb, Instagram, Facebook, Twitter, Wikipedia from external_ids) → Photos gallery.
- **Actor Timeline**: A chronological view of a Person's career milestones, surfaced via their TMDB credits ordered by release/air date.
- **Collaboration**: A relationship between two Persons who have worked together on a movie or TV show. Derived by analyzing shared credits in the TMDB data.


- **User**: Any registered person on the platform.
- **Creator**: Public-facing user with verification and content-production focus.
- **Critic**: Specialized creator focused on reviews and analysis.
- **Studio/Brand**: Organizational profile for studios, distributors, or brands.

## Movie Quotes

- **Movie Quote**: A pre-existing piece of dialogue from a known movie. Sourced from an external API ([movie-quotes-api.vercel.app](https://movie-quotes-api.vercel.app/api/v1/quotes)), fetched by `scripts/seed-quotes.ts`, matched to TMDB movies by title+year, and cached in CineSphere's `movieQuotes` table (FK → `movies`). Not user-generated. Used for quote cards, reels, social posts, and "Guess the movie" games.
- **Quote Search by Title**: Search quotes by the movie's title (via `?title=` param on `GET /api/quotes`). Uses PostgreSQL `ILIKE` on `movies.title` for case-insensitive matching.
- **Quote Keyword Search**: Search quotes by text content (via `?keyword=` param on `GET /api/quotes`). Uses PostgreSQL `ILIKE` on `movie_quotes.quote`.
- **Random Quote**: Returns a single random quote with full movie metadata (via `GET /api/quotes/random`). Uses PostgreSQL `ORDER BY RANDOM()`.

## Relationships

- **Follow**: Directed relationship between two users enabling feed curation. One-way (like Instagram/Twitter) — no bidirectional acceptance required.
- **Friend**: UI label for the collection view of follow relationships. The Friends page at `/friends` shows three tabs: Followers (users who follow you), Following (users you follow), and Discover (suggested users + search). The underlying model remains directed follows.
- **Mutual**: A user who both follows you and is followed by you. Indicated by a "Follows you" badge on the Followers tab.
- **Like**: Positive reaction to content (reel, review, post, comment).
- **Comment**: Textual response attached to content, supports nesting.
- **Share**: Repost or forward content to external platforms via native OS share sheet (Web Share API / clipboard copy). Distinct from **Recommend**, which sends a movie directly into a friend's conversation thread.

## Recommendations

- **Recommend Movie page** (`/recommend`): Two-tab feature replacing the old `/pick` page. Tab 1: **Search a Movie** — user searches a title and gets a horizontal scroll row of similar movies via the TMDB Similar Movies endpoint. Tab 2: **By Mood** — user selects mood/type/genre and gets a personalized recommendation via the Content-Based Filtering engine.
- **Content-Based Filtering**: Algorithm powering the By Mood tab. Analyzes a user's watched history (highly-rated movies) to build a taste profile (preferred genres with weights), then scores TMDB candidates across three weighted factors: genre overlap (50%), TMDB rating (30%), and popularity (20%). Returns the single best match with a human-readable explanation. Falls back to TMDB trending when no history exists.
- **TMDB Similar Movies**: Algorithm powering the Search a Movie tab. Uses TMDB's proprietary hybrid algorithm (genre overlap, keywords, cast/crew connections, and collaborative co-viewing patterns) to find movies related to a user-selected seed movie. Returns up to 12 results in a horizontal scroll row.
- **Taste Profile**: A user's personal preference model built from their `userMovieEntries` where `rating >= 4`. Contains preferred genre IDs, per-genre average ratings, and a list of top genres sorted by weight. Used exclusively by the content-based filtering engine.
- **Algorithm Metadata**: Score breakdown and explanation returned alongside each recommendation. Includes total score, genre/rating/popularity sub-scores, explanation text, number of candidates evaluated, and taste profile summary (watched count, top genres).

## Movie Predictions

- **Prediction**: A user's forecast of an upcoming movie's performance metrics (IMDb score, RT Critics score, Opening Weekend Box Office). Users compete for accuracy scores and climb leaderboards.
- **Prediction League**: The feature at `/predictions` where users browse upcoming movies open for predictions, submit forecasts, and see scored results after release.
- **Prediction Fields**: Three metrics per movie — IMDb Score (0.0–10.0), RT Critics Score (0–100%), Opening Weekend Box Office ($). Users predict all three before the prediction window closes.
- **Prediction Window**: Opens when a movie is added to the prediction pool. Closes at the movie's release date. After closing, no further predictions can be submitted.
- **Prediction Results**: After release, when actual metrics are available, results are published. Each user's accuracy is scored per field: IMDb (`max(0, 100 - |diff| × 10)`), RT (`max(0, 100 - |diff|)`), Box Office (`max(0, 100 - (|diff| / actual) × 100)`). Total score is the average of all three field scores.
- **Leaderboard**: Ranked list of users by total prediction accuracy across all scored predictions. Available at `/predictions/leaderboard`.
- **Prediction Lifecycle**: `open` (accepting submissions) → `closed` (locked, awaiting results) → `results` (actuals published, scores computed).
- **User Prediction**: A user's submitted forecast for a specific movie prediction. Stored in `userPredictions` table with unique constraint on (predictionId, userId) — one prediction per user per movie.

## XP & Gamification

- **XP (Experience Points)**: Numeric progress currency earned by movie-related activity. Awarded server-side by `addXP()` in `lib/xp/index.ts`. XP values: watch=50, rating=10, review=25, comment=5, like_received=2.
- **Level**: Derived from total XP via `floor(sqrt(xp/50))`. Displayed in profile and XP bar. Triggers a Level Up modal on increase.
- **Level Title**: Readable label for a level range. Ranges: 1→New Viewer, 2-4→Casual Watcher, 5-9→Cinephile, 10-19→Film Addict, 20-49→Movie Critic, 50+→Legendary Director.
- **XP Log**: Audit trail in `xp_logs` table. Unique index on `(userId, actionType, referenceId)` prevents duplicate XP for the same action (anti-spam).
- **User Stats**: 1:1 row in `user_stats` table keyed on `userId`. Tracks running totals: `totalXp`, `currentLevel`, `moviesWatched`, `reviewsCount`, `commentsCount`, `likesReceived`.
- **XP Gain Toast**: Floating gradient pill "+50 XP" that appears at bottom-center when XP is earned. Uses spring animation. Auto-dismisses after 2.2s.
- **Level Up Modal**: Fullscreen overlay with trophy icon, old→new level animation, level title, and "Continue" button. Triggered when `addXP()` returns `leveledUp: true`.
- **XP Provider**: React context (`XpProvider`) wrapping the AppShell. Exposes `triggerXpGain(payload)` for client components to show toasts and modals. API routes return `xp` payload alongside regular response data.

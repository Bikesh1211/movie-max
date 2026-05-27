# CineSphere — Design Specification

> **Implementation-ready design spec for CineSphere**: a movie-focused social platform blending Instagram engagement, Letterboxd movie tracking, and TikTok short-form video. Built with Next.js 16 + React 19 + Mantine UI v9 + Tailwind CSS v4.

---

## 1. Brand & Identity

| Attribute | Value |
|-----------|-------|
| **Product Name** | CineSphere |
| **Tagline** | (TBD — suggests "Your cinema. Your sphere." or similar) |
| **Personality** | Cinematic, social, vibrant, premium |
| **Emotional Palette** | Dark-first + vibrant gradient accents (purple → pink → orange). Cinema gravity meets social energy. |

### Logo Guidelines
- **Primary**: Icon mark (stylized sphere/circle with cinema motifs — film reel, aperture, or lens flare) + wordmark "CineSphere"
- **Wordmark font**: Serif display (matches heading typography)
- **Icon-only**: For avatar, favicon, tab bar icon
- **Color**: White on dark surfaces, dark on light surfaces, gradient version for splash screens

---

## 2. Design Tokens

### 2.1 Color System

Dark mode is primary; light mode inverts surfaces while keeping the accent palette.

#### 2.1.1 Core Palette

```
// Surface — Dark (default)
--surface-primary:   #0a0a0f   (deepest background)
--surface-secondary: #12121a   (card/sheet background)
--surface-tertiary:  #1a1a26   (elevated surfaces, hover states)
--surface-border:    #2a2a3a   (borders, dividers)
--surface-overlay:   rgba(0, 0, 0, 0.6)  (modal/drawer backdrop)

// Surface — Light
--surface-primary:   #fafafa
--surface-secondary: #ffffff
--surface-tertiary:  #f0f0f5
--surface-border:    #e0e0ea
--surface-overlay:   rgba(0, 0, 0, 0.4)

// Text
--text-primary:      #f0f0f5  (dark) / #0a0a0f (light)
--text-secondary:    #9090a5  (dark) / #6a6a80 (light)
--text-tertiary:     #606075  (dark) / #9090a0 (light)
--text-inverse:      #0a0a0f  (dark) / #f0f0f5 (light)

// Accent Gradient
--gradient-primary:  linear-gradient(135deg, #7c3aed, #ec4899, #f97316)
--gradient-subtle:   linear-gradient(135deg, rgba(124, 58, 237, 0.15), rgba(236, 72, 153, 0.10))

// Semantic
--accent-success:    #22c55e
--accent-warning:    #f59e0b
--accent-error:      #ef4444
--accent-info:       #3b82f6
```

#### 2.1.2 Mantine Color Arrays

Mantine expects 10-shade arrays. We override primary (violet) and define a custom neutral/dark array.

**Primary (Violet range)**:
```
CineSphereViolet: [
  "#f3e8ff", "#e5d0ff", "#d4b0ff", "#c08aff", "#a966ff",
  "#7c3aed", "#6d28d9", "#5b21b6", "#4c1d95", "#3b0f7a"
]
```

**Dark surface colors** (Mantine `dark` override):
```
CineSphereDark: [
  "#0a0a0f",  // dark 0 — deepest bg
  "#12121a",  // dark 1 — card/sheet
  "#1a1a26",  // dark 2 — elevated
  "#222233",  // dark 3 — hover
  "#2a2a3a",  // dark 4 — border
  "#3a3a4a",  // dark 5 — disabled
  "#505065",  // dark 6
  "#707085",  // dark 7
  "#a0a0b5",  // dark 8
  "#d0d0e0",  // dark 9
]
```

#### 2.1.3 Tailwind Theme Extension

```css
@import "tailwindcss";
@import "@mantine/core/styles.css";
@source "../node_modules/tailwind-preset-mantine";

@theme {
  --color-surface-primary: #0a0a0f;
  --color-surface-secondary: #12121a;
  --color-surface-tertiary: #1a1a26;
  --color-surface-border: #2a2a3a;
  --color-text-primary: #f0f0f5;
  --color-text-secondary: #9090a5;
  --color-text-tertiary: #606075;
  --color-accent-violet: #7c3aed;
  --color-accent-pink: #ec4899;
  --color-accent-orange: #f97316;
  --font-display: "Instrument Serif", "Georgia", serif;
  --font-body: "Inter", system-ui, sans-serif;
}
```

### 2.2 Typography

| Level | Font Family | Weight | Size (desktop) | Size (mobile) | Line Height | Letter Spacing |
|-------|-------------|--------|----------------|---------------|-------------|----------------|
| **Display 1** | Serif (Instrument Serif) | 700 | 56px | 40px | 1.1 | -0.02em |
| **Display 2** | Serif | 700 | 40px | 32px | 1.15 | -0.01em |
| **Heading 1** | Serif | 600 | 32px | 26px | 1.2 | — |
| **Heading 2** | Serif | 600 | 26px | 22px | 1.25 | — |
| **Heading 3** | Inter (sans) | 600 | 20px | 18px | 1.3 | — |
| **Subtitle** | Inter | 500 | 16px | 15px | 1.4 | +0.01em |
| **Body** | Inter | 400 | 15px | 14px | 1.6 | — |
| **Body Small** | Inter | 400 | 13px | 13px | 1.5 | — |
| **Caption** | Inter | 400 | 12px | 12px | 1.4 | +0.02em |
| **Button/Label** | Inter | 600 | 14px | 14px | 1.2 | +0.02em |
| **Movie Title** | Serif | 600 | 22px | 18px | 1.2 | — |
| **Serif Body** | Instrument Serif | 400 | 17px | 16px | 1.7 | — |

**Implementation**: Heading/Titles use `<Title>` from Mantine with custom font-family. Body uses `<Text>` with Inter.

### 2.3 Spacing Scale

Use Mantine's default spacing scale (xs=4, sm=8, md=16, lg=24, xl=32) extended with:

```
--space-2xl: 48px
--space-3xl: 64px
--space-4xl: 96px
--space-section: 80px   (between major page sections)
```

### 2.4 Border Radius

```
--radius-none:   0px
--radius-sm:     4px     (badges, tags)
--radius-md:     8px     (cards, inputs, buttons)
--radius-lg:     12px    (modals, sheets, larger cards)
--radius-xl:     16px    (bottom sheet, page-level containers)
--radius-full:   9999px  (avatars, pills, circular elements)
```

### 2.5 Shadows

```
--shadow-sm:    0 1px 2px rgba(0,0,0,0.3)
--shadow-md:    0 4px 12px rgba(0,0,0,0.4)
--shadow-lg:    0 8px 30px rgba(0,0,0,0.5)
--shadow-xl:    0 20px 60px rgba(0,0,0,0.6)
--shadow-glow:  0 0 20px rgba(124,58,237,0.3)   (accent glow for interactive elements)
```

### 2.6 Breakpoints

```
--bp-sm:  640px   (mobile landscape)
--bp-md:  768px   (tablet)
--bp-lg:  1024px  (desktop)
--bp-xl:  1280px  (desktop wide)
--bp-2xl: 1536px  (ultra-wide)
```

---

## 3. Mantine Theme Configuration

The Mantine `createTheme` call that goes in the app shell:

```typescript
import { createTheme, virtualColor } from "@mantine/core";

export const theme = createTheme({
  fontFamily: "Inter, system-ui, sans-serif",
  fontFamilyMonospace: "Geist Mono, monospace",
  headings: {
    fontFamily: '"Instrument Serif", Georgia, serif',
    fontWeight: "600",
  },
  primaryColor: "cineSphereViolet",
  primaryShade: 5,
  colors: {
    cineSphereViolet: [
      "#f3e8ff", "#e5d0ff", "#d4b0ff", "#c08aff", "#a966ff",
      "#7c3aed", "#6d28d9", "#5b21b6", "#4c1d95", "#3b0f7a",
    ],
    cineSphereDark: [
      "#0a0a0f", "#12121a", "#1a1a26", "#222233", "#2a2a3a",
      "#3a3a4a", "#505065", "#707085", "#a0a0b5", "#d0d0e0",
    ],
  },
  defaultRadius: "md",
  radius: {
    xs: "4px",
    sm: "6px",
    md: "8px",
    lg: "12px",
    xl: "16px",
  },
  shadows: {
    xs: "0 1px 2px rgba(0,0,0,0.3)",
    sm: "0 2px 4px rgba(0,0,0,0.35)",
    md: "0 4px 12px rgba(0,0,0,0.4)",
    lg: "0 8px 30px rgba(0,0,0,0.5)",
    xl: "0 20px 60px rgba(0,0,0,0.6)",
  },
  components: {
    Button: {
      defaultProps: {
        radius: "md",
      },
      styles: {
        root: {
          fontWeight: 600,
          letterSpacing: "0.02em",
        },
      },
    },
    Card: {
      defaultProps: {
        radius: "lg",
        bg: "var(--surface-secondary)",
      },
    },
    Modal: {
      defaultProps: {
        radius: "lg",
        overlayProps: { blur: 8, backgroundOpacity: 0.6 },
      },
    },
    Paper: {
      defaultProps: {
        bg: "var(--surface-secondary)",
      },
    },
  },
  other: {
    gradientPrimary: "linear-gradient(135deg, #7c3aed, #ec4899, #f97316)",
    gradientSubtle: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(236,72,153,0.10))",
  },
});
```

---

## 4. Layout & App Shell

### 4.1 Responsive Architecture

| Breakpoint | Navigation | Layout |
|------------|------------|--------|
| <768px (mobile) | Bottom tab bar (5 items) | Single column, full-width |
| 768-1024px (tablet) | Bottom tab bar | Max-width 720px centered |
| 1024px+ (desktop) | Left sidebar (expanded by default, collapsible to icons) | Max-width 1280px centered with sidebar |

### 4.2 Desktop Sidebar

Width: 240px (expanded) / 64px (collapsed)

```
┌─────────────────────────────────────────────────────┐
│  ┌──────────┐                                       │
│  │ Logo     │  ← 32px height, brand mark + name     │
│  ├──────────┤                                       │
│  │ 🏠 Home  │                                       │
│  │ 🔍 Search│                                       │
│  │ ➕ Create│                                       │
│  │ 🔔 Notif.│                                       │
│  │ 👤 Profile│                                      │
│  │ 📚 Library│                                      │
│  ├──────────┤                                       │
│  │ ⚙️ Theme │  ← dark/light toggle                  │
│  │ 🚪 Logout│                                       │
│  └──────────┘                                       │
│                                         Content Area │
│                                                       │
│                                                       │
└─────────────────────────────────────────────────────┘
```

Collapse trigger: hamburger icon at top of sidebar or `Ctrl+B`.

### 4.3 Mobile Bottom Tab Bar

```
┌──────┬──────┬──────┬──────┬──────┐
│ 🏠   │ 🔍  │  ➕  │ 🔔  │ 👤  │
│ Home │Search│Create│ Not. │Profile│
└──────┴──────┴──────┴──────┴──────┘
```

- **Create (+)**: Center item, visually prominent (larger icon, gradient background circle, elevation shadow). Opens action sheet.
- **Badge**: Red dot with count on Notifications.
- **Active state**: Gradient text icon (violet → pink).

### 4.4 App Shell Component Tree

```
<AppShell>
  <AppShell.Sidebar>         ← desktop only, hidden on mobile
    <SidebarHeader logo />
    <SidebarNav items={navItems} />
    <SidebarFooter themeToggle logout />
  </AppShell.Sidebar>

  <AppShell.Main>
    {children}               ← page content
  </AppShell.Main>

  <BottomTabBar />           ← mobile only, fixed bottom
</AppShell>
```

---

## 5. Route Structure

```
/                           → Home Feed (Following | For You)
/search                     → Search page
/search?q=:query            → Search with results
/reels                      → Full-screen Reels player
/reels/:id                  → Specific reel
/movies                     → Movies browse (trending, popular, etc.)
/movies/:id                 → Movie Details
/movies/:id/review          → Review composer
/@:username                 → User/Profile page
/@:username/library         → User's Library (Watchlist | Diary | Collections)
/@:username/following       → User's following list
/@:username/followers       → User's followers list
/notifications              → Notifications feed
/communities/:id            → Community page
/messages                   → DM list (Phase 2)
/messages/:id               → DM conversation (Phase 2)
/create                     → Create (review | post | reel) — routes based on type
/settings                   → User settings
/settings/profile           → Edit profile
/settings/privacy           → Privacy & security
/settings/notifications     → Notification preferences
/settings/appearance        → Theme, font size, reduced motion
/auth/login                 → Login
/auth/register              → Register
/auth/forgot-password       → Password reset
/admin                      → Admin dashboard (moderation, analytics)
```

### Auth-gating Pattern

Routes requiring auth (`/create`, `/notifications`, `/settings`, `/*/library`, posting actions) show a login modal overlay if the user is unauthenticated rather than redirecting to `/auth/login`. The `/auth/*` pages are standalone for direct access.

---

## 6. Page Specifications

### 6.1 Home Feed (`/`)

**Purpose**: Primary engagement surface. Endless scroll of social + algorithmic content.

#### Layout

```
┌──────────────────────────────────┐
│ Feed Type Tabs                   │
│ [Following]  [For You]           │  ← pill-shaped, gradient active
├──────────────────────────────────┤
│                                  │
│ ┌─ Content Unit ──────────────┐  │
│ │  [avatar] [name] · 2h ago   │  │
│ │  Movie Poster + Title        │  │  ← varies by type
│ │  Review excerpt / reel thumb │  │
│ │  [♡ 42] [💬 12] [↗ 5]       │  │  ← action bar
│ └──────────────────────────────┘  │
│                                  │
│ ┌─ Content Unit ──────────────┐  │
│ │  Reel (vertical preview)     │  │  ← auto-play preview on hover/scroll-in
│ │  [♡ 128] [💬 23] [↗ 8]      │  │
│ └──────────────────────────────┘  │
│                                  │
│ ┌─ Content Unit ──────────────┐  │
│ │  "What's your hot take?"     │  │  ← discussion card
│ │  Text discussion preview     │  │
│ │  [♡ 7] [💬 34] [↗ 2]        │  │
│ └──────────────────────────────┘  │
│                                  │
│         [Load More / Spinner]    │
└──────────────────────────────────┘
```

#### Content Unit Types

| Type | Card Style | Height | Key Visual |
|------|-----------|--------|------------|
| **Reel preview** | Full-width, 16:9 aspect ratio | 280px | Video thumbnail with play icon overlay, duration badge |
| **Review (short)** | Compact, 2-line excerpt | 120px | Movie poster thumbnail (40x60), star rating, user avatar |
| **Review (long)** | Rich, backdrop background | 320px | Blurred movie backdrop, overlay text, inline media |
| **Discussion** | Text-forward, minimal | 100px | No image, large avatar, topic title bold |
| **Post** | Standard social card | variable | Image/GIF if attached, otherwise text-only |
| **Community post** | Card with community label | variable | Community icon + name as badge |

#### Feed Scroll Behavior

- **Infinite scroll** with intersection observer trigger
- **Reels auto-play** when 60% visible in viewport, pause on scroll away
- **Pull-to-refresh** on mobile
- **Scroll position restored** on back navigation

#### States

| State | UI |
|-------|-----|
| **Loading** | Skeleton cards (3-4 shimmer placeholders) |
| **Empty** | Illustrated empty state with CTA to follow users or explore trending |
| **Error** | Inline error banner with retry button |
| **Offline** | Stale content with "You're offline" indicator |

---

### 6.2 Movie Details (`/movies/:id`)

**Purpose**: Central hub for all content about a specific movie.

#### Layout (Desktop — Staggered Immersive)

```
┌─────────────────────────────────────────────────┐
│ ┌───────────────────────────────────────────┐   │
│ │                                           │   │
│ │         Full-bleed Backdrop Image          │   │  ← parallax on scroll
│ │         with gradient overlay             │   │
│ │                                           │   │
│ │  ┌────────┐  ┌─────────────────────────┐  │   │
│ │  │ Poster  │  │ 🎬 Movie Title          │  │   │  ← poster floats over
│ │  │ 200x300 │  │ 2026 · PG-13 · 2h 28m   │  │   │  bottom of hero
│ │  │         │  │ ⭐ 8.4 · Genres · Dir    │  │   │
│ │  └────────┘  │                          │  │   │
│ │              │ [➕ Watchlist] [⭐ Rate]  │  │   │
│ │              │ [✏️ Review]    [↗ Share]│  │   │
│ │              └─────────────────────────┘  │   │
│ └───────────────────────────────────────────┘   │
│                                                  │
│ ┌─ Synopsis ─────────────────────────────────┐  │
│ │ A short logline or full synopsis...         │  │
│ │ [Read more]                                 │  │
│ └─────────────────────────────────────────────┘  │
│                                                  │
│ ┌─ Cast (horizontal scroll) ────────────────┐  │
│ │ [Actor1] [Actor2] [Actor3] [Actor4] ...    │  │  ← circular photos + names
│ │  as: Role1   as: Role2                     │  │     with arrow navigation
│ └─────────────────────────────────────────────┘  │
│                                                  │
│ ┌─ Reviews (horizontal scroll) ──────────────┐  │
│ │ [ReviewCard] [ReviewCard] [ReviewCard] ...  │  │  ← 2-3 visible, snap scroll
│ │                                  [See all →]│  │
│ └─────────────────────────────────────────────┘  │
│                                                  │
│ ┌─ Reels About This Movie (horizontal) ──────┐  │
│ │ [Reel] [Reel] [Reel] [Reel] ...            │  │  ← square thumbnails
│ │                                  [See all →]│  │
│ └─────────────────────────────────────────────┘  │
│                                                  │
│ ┌─ More Like This (horizontal) ──────────────┐  │
│ │ [MovieCard] [MovieCard] [MovieCard] ...     │  │  ← poster grid
│ └─────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

#### Mobile Adaptation

- Backdrop hero collapses to 200px height
- Poster floats left, metadata stacks to the right
- Horizontal carousels become vertical sections — user scrolls down
- Cast: horizontal scroll preserved (touch-friendly)
- Action buttons collapse to icon-only row

#### Movie Data Sections

| Section | Data Source (TMDB) | Display |
|---------|-------------------|---------|
| Hero | `backdrop_path` | Full-bleed image, gradient bottom overlay |
| Poster + Info | `poster_path`, title, release_date, runtime | Floating poster, metadata stack |
| Rating | `vote_average` | Circular ring with animated fill, or star display |
| Synopsis | `overview` | Expandable text (3-line preview) |
| Cast | `credits.cast` (top 15) | Horizontal avatar scroll |
| Crew | `credits.crew` | Key roles (Director, Writers, Producers) |
| Genres | `genres` | Pill badges |
| Trailers | `videos` | YouTube thumbnail with play button → iframe |
| Streaming | `watch/providers` | Platform logos (flatrate, rent, buy) |
| Similar | `similar` | Poster grid horizontal scroll |
| Reviews | (CineSphere API) | Horizontal card scroll + "See all" |

#### States

| State | UI |
|-------|-----|
| **Loading** | Full-page shimmer skeleton matching layout structure (hero placeholder, poster skeleton, text lines) |
| **Not found** | "Movie not found" with search CTA |
| **Error** | Error message with retry |
| **No reviews** | "Be the first to review" CTA card |
| **No streaming** | "Not available on any platform" with notify-me button |

---

### 6.3 Reels Player (`/reels` or overlay)

**Purpose**: Full-screen, immersive short-form video browsing.

#### Layout

```
┌──────────────────────────────────┐
│                                  │
│                                  │
│           VIDEO CONTENT          │  ← full-screen, aspect-fill
│           (auto-play)            │
│                                  │
│                                  │
│  ┌──────────────────────────┐    │
│  │ ♡ 12.4K  💬 143  ↗ 2.1K │    │  ← action column (right-aligned)
│  │                          │    │     overlay on video, semi-transparent
│  │ [Avatar] @username       │    │
│  │ Movie: Inception (2010)  │    │
│  │ [View Movie →]           │    │
│  └──────────────────────────┘    │
│                                  │
│  ┌─ Caption ─────────────────┐   │
│  │ "This scene is pure       │   │  ← bottom overlay
│  │  cinema perfection..."    │   │     expandable
│  └───────────────────────────┘   │
│                                  │
│  ──── swipe up for next ──────   │
└──────────────────────────────────┘
```

#### Navigation

- **Swipe up**: Next reel (with spring animation, current reel shrinks and fades)
- **Swipe down**: Previous reel (or refresh if at top)
- **Tap left**: Pause/play
- **Tap right**: Open movie details page
- **Long press**: Mute/unmute

#### Where Reels Appear

1. **In Feed**: As a content unit (16:9 preview card, tap opens full player)
2. **Dedicated route** (`/reels`): Full-screen immersive mode, accessible from Search tab
3. **Movie Details** (`/movies/:id`): "Reels About This Movie" horizontal carousel

#### Interaction States

| Action | Visual Feedback |
|--------|----------------|
| Like | Heart icon fills + spring scale animation (1→1.3→1) + haptic |
| Swipe up | Spring physics, next reel slides in from bottom |
| Swipe down | Previous reel reveals from top |
| Mute toggle | Speaker icon crossfade |
| View movie | Sheet slides up with movie details mini-card |

---

### 6.4 Profile Page (`/@:username`)

**Purpose**: User identity, portfolio of their content, and social stats.

#### Layout

```
┌──────────────────────────────────┐
│ ┌────────────────────────────┐   │
│ │      Banner Image          │   │  ← 16:9 ratio, default gradient if none
│ │                            │   │
│ │            ┌──────┐        │   │
│ │            │Avatar│        │   │  ← 96px circle, overlaps banner bottom
│ │            └──────┘        │   │
│ └────────────────────────────┘   │
│                                  │
│   @username         [Follow]     │  ← verified badge next to name (if creator)
│   Display Name                   │
│   🎬 142 watched · 89 reviews   │
│   Bio text here...               │
│   🔗 social links                │
│                                  │
│   ┌── Stats Row ─────────────┐   │
│   │ Followers  │ Following   │   │
│   │   12.4K    │   843       │   │  ← tappable, opens list
│   └──────────────────────────┘   │
│                                  │
│   [Posts] [Reviews] [Watchlist]  │  ← tab bar, gradient active indicator
│   [Likes] [Communities]          │
│                                  │
│   ┌─ Tab Content ────────────┐   │
│   │                           │   │  ← grid/list depending on tab
│   │ Content based on          │   │
│   │ selected tab              │   │
│   │                           │   │
│   └───────────────────────────┘   │
└──────────────────────────────────┘
```

#### Tab Content

| Tab | Display |
|-----|---------|
| **Posts** | Grid of social posts (2-column on mobile, 3-column on desktop) |
| **Reviews** | List of review cards (compact format) with rating, movie poster, excerpt |
| **Watchlist** | Grid of movie posters (4-column desktop, 3-column mobile) |
| **Likes** | Grid of liked movies + liked reviews |
| **Communities** | List of communities they're a member of |
| **Analytics** (creator only) | Charts: views, engagement, follower growth, top content |

#### Profile Types

| Type | Differences |
|------|-------------|
| **User** | Default, standard stats |
| **Creator** | Verified badge, Analytics tab, "Subscribe" or "Support" button |
| **Critic** | Verified badge, "Critic" label, review count emphasized, average rating shown |
| **Studio/Brand** | Organization profile, "Official" badge, link to website |

---

### 6.5 Search Page (`/search`)

**Purpose**: Find movies, people, reviews, reels, and communities.

#### Layout

```
┌──────────────────────────────────┐
│ ┌──────────────────────────┐     │
│ │  🔍 Search movies,       │     │  ← large search bar, auto-focused
│ │     people, reviews...   │     │     on mount
│ └──────────────────────────┘     │
│                                  │
│ ┌─ Recent Searches ──────────┐   │  ← only shown when search is empty
│ │  • Inception               │   │
│ │  • Christopher Nolan       │   │
│ │  [Clear all]               │   │
│ └────────────────────────────┘   │
│                                  │
│ ┌─ Trending Searches ───────┐   │
│ │  🔥 Dune: Part Three      │   │
│ │  🔥 The Batman II         │   │
│ └────────────────────────────┘   │
│                                  │
│ ──── when user types ────────    │
│                                  │
│ [Movies] [People] [Reviews]      │  ← category tabs, appear after typing
│ [Reels] [Communities]            │
│                                  │
│ ┌── Results ────────────────┐    │
│ │                            │    │
│ │  Results vary by tab       │    │
│ │                            │    │
│ └────────────────────────────┘    │
└──────────────────────────────────┘
```

#### Results Display by Tab

| Tab | Layout |
|-----|--------|
| **Movies** | Grid of movie cards with poster, title, year, rating |
| **People** | List of user profiles + actors/directors with avatar, name, role badge |
| **Reviews** | List of review cards, compact format |
| **Reels** | 3-column grid of reel thumbnails with play icon |
| **Communities** | List of community cards with icon, name, member count |

#### Interaction

- **Debounced search**: 300ms delay after user stops typing
- **Autocomplete dropdown**: Shows suggestions after 2+ characters
- **Recent searches**: Persisted in localStorage, max 10 items
- **Filter chips**: Below search bar for advanced filtering (genre, year, rating range, language)

---

### 6.6 Library (`/@:username/library`)

**Purpose**: Personal movie collection management and viewing diary.

```
┌──────────────────────────────────┐
│  My Library                      │
│                                  │
│  [Watchlist] [Diary] [Collections]  │  ← tabs
│                                  │
│ ┌─ Tab Content ──────────────┐   │
│ │  ┌────┐┌────┐┌────┐┌────┐ │   │
│ │  │Post││Post││Post││Post│ │   │  ← movie poster grid (Watchlist)
│ │  └────┘└────┘└────┘└────┘ │   │
│ │  ┌────┐┌────┐┌────┐┌────┐ │   │
│ │  │Post││Post││Post││Post│ │   │
│ │  └────┘└────┘└────┘└────┘ │   │
│ └────────────────────────────┘   │
└──────────────────────────────────┘
```

#### Watchlist Tab
- **Default view**: Movie poster grid (4-col desktop, 3-col mobile)
- **Sort**: Recently added, title, rating, release date
- **Filter**: By genre, by collection
- **Drag to reorder**: Desktop only
- **Bulk actions**: Select multiple → Add to collection, remove

#### Diary Tab
- **Default view**: Chronological list (newest first)
- **Each entry**: Movie poster thumbnail, title, rating (stars), watched date, mood emoji, rewatch count, notes excerpt
- **Calendar view**: Toggle to calendar heatmap showing watched days
- **Stats**: Total watched, average rating, most-watched genre, this month count

#### Collections Tab
- **Default view**: Grid of collection cards
- **Each collection**: Cover image (collage of up to 4 posters), name, movie count
- **Default collections**: "Want to Watch" (the main watchlist), "Watched" (populated by diary)
- **Custom collections**: User-created, editable

---

### 6.7 Notifications Page (`/notifications`)

**Purpose**: Activity feed of social interactions and system alerts.

```
┌──────────────────────────────────┐
│  Notifications                   │
│                                  │
│  ┌── Today ───────────────────┐  │  ← section header
│  │                            │  │
│  │ 🔥 [Avatar] @user liked    │  │
│  │    your review of "Inception" │  │  ← tappable item
│  │    2h ago                   │  │
│  │                            │  │
│  │ 👤 [Avatar] @user2 followed│  │
│  │    you                     │  │
│  │    5h ago                   │  │
│  │                            │  │
│  │ 💬 [Avatar] @user3 replied  │  │
│  │    to your comment          │  │
│  │    8h ago                   │  │
│  └────────────────────────────┘  │
│                                  │
│  ┌── This Week ──────────────┐   │
│  │  ...                       │   │
│  └────────────────────────────┘   │
│                                  │
│  ┌── Earlier ────────────────┐   │
│  │  ...                       │   │
│  └────────────────────────────┘   │
└──────────────────────────────────┘
```

#### Notification Types

| Type | Icon | Action on Tap |
|------|------|---------------|
| Like | ♡ (or heart) | Navigate to liked content |
| Comment | 💬 | Navigate to comment thread |
| Follow | 👤 | Navigate to follower's profile |
| Mention | @ | Navigate to mention context |
| Share | ↗ | Navigate to shared content |
| Review | ✏️ | Navigate to review |
| System | 🔔 | Open system message |
| Movie release | 🎬 | Navigate to movie |
| Achievement | 🏆 | Open achievement details |

**Badge behavior**: New notifications since last seen shown with blue dot. Mark all as read button at top. Individual tap marks as read.

---

### 6.8 Create Flow

**Purpose**: Compose and publish user-generated content.

#### Step 1: Action Sheet (triggered by +)

```
┌──────────────────────────────────┐
│                                  │
│  ✏️ Write a Review              │  ← with movie search after selecting
│                                  │
│  🎬 Upload a Reel               │  ← opens camera roll / record
│                                  │
│  💬 Create a Post                │  ← text + optional image/GIF
│                                  │
│  🗣️ Start a Discussion           │  ← topic + body + community selector
│                                  │
│  ────────────────────────────    │
│  Cancel                           │
└──────────────────────────────────┘
```

#### Review Composer

```
┌──────────────────────────────────┐
│  ✏️ New Review                  │
│                                  │
│  Search for a movie...  [🔍]     │  ← typeahead search
│                                  │
│  ┌── Selected Movie ──────────┐  │
│  │ [Poster] Inception (2010)  │  │  ← appears after selection
│  │           Christopher Nolan │  │
│  └────────────────────────────┘  │
│                                  │
│  ⭐⭐⭐⭐⭐  ← Rating component   │  ← tap to rate
│                                  │
│  ┌── Review Text ────────────┐   │
│  │  Write your review...      │   │  ← auto-resizing textarea
│  │                            │   │
│  └────────────────────────────┘   │
│                                  │
│  [📷 Add Images] [🎭 Spoiler?]   │
│                                  │
│            [Publish]  [Draft]    │
└──────────────────────────────────┘
```

States: Loading (movie search), Empty (no movie selected), Composing (movie selected, filled), Publishing (loading spinner on button), Error (inline error message), Success (redirect to review).

---

### 6.9 Community Page (`/communities/:id`)

**Purpose**: Themed discussion groups around movies, genres, directors, etc.

```
┌──────────────────────────────────┐
│ ┌─ Community Header ──────────┐  │
│ │ [Cover] Icon + Name         │  │
│ │ 12.4K members · Created 2026│  │
│ │ [Join] [Share]              │  │
│ │ Rules: "Be respectful..."   │  │  ← expandable rules
│ └────────────────────────────┘  │
│                                  │
│ [Feed] [Pinned] [Members]  ← tabs │
│                                  │
│ ┌── Feed ───────────────────┐   │
│ │  📌 [Pinned] Community     │   │  ← moderator pinned posts
│ │     rules update           │   │
│ │                            │   │
│ │  🗣️ "What's your           │   │
│ │   unpopular opinion?"      │   │  ← discussion threads
│ │   💬 89 comments           │   │
│ │                            │   │
│ │  🎬 "Inception re-release" │   │
│ │   💬 34 comments           │   │
│ └────────────────────────────┘   │
└──────────────────────────────────┘
```

---

### 6.10 Auth Pages

#### Login Modal (triggered by auth wall)

```
┌──────────────────────────────────┐
│            CineSphere             │  ← logo
│                                  │
│  Welcome back                    │
│                                  │
│  ┌──────────────────────────┐    │
│  │ Email                     │    │
│  └──────────────────────────┘    │
│  ┌──────────────────────────┐    │
│  │ Password                  │    │
│  └──────────────────────────┘    │
│                                  │
│  [Forgot password?]              │
│                                  │
│  [Log In]                        │  ← gradient button, full-width
│                                  │
│  ────── or continue with ──────  │
│                                  │
│  [Google] [Apple] [Facebook]     │  ← icon buttons
│                                  │
│  Don't have an account? Sign Up  │
└──────────────────────────────────┘
```

States: Idle, Submitting (spinner on button), Error (inline error), Success (close modal, redirect to intended action).

#### Registration Flow (post-signup)

1. Create account (email/password or social)
2. Pick your favorite genres (chip selector, 3+ required)
3. Follow popular critics/creators (suggestions grid)
4. Set display name + avatar (optional skip)
5. → Land on Home Feed (For You tab)

---

## 7. Interaction Patterns

### 7.1 Navigation Transitions

| Transition | Where | Timing | Easing |
|-----------|-------|--------|--------|
| **Page fade** | All route changes | 200ms | ease-in-out |
| **Page slide-up** | Modal/drawer transitions | 300ms | spring (stiffness 300, damping 30) |
| **Tab switch** | Feed tabs, profile tabs | 150ms | ease-out |
| **Sidebar collapse** | Desktop sidebar | 250ms | spring (stiffness 200, damping 25) |

### 7.2 Micro-interactions

| Element | Trigger | Animation | Timing |
|---------|---------|-----------|--------|
| **Like button** | Tap | Heart icon: scale(1) → scale(1.3) → scale(1), color fills with gradient. Confetti burst on first like. | 300ms spring |
| **Bookmark/Save** | Tap | Icon slides into bookmark position, brief glow | 200ms |
| **Rating stars** | Hover/tap | Star fills with spring bounce, slight stagger per star | 150ms per star |
| **Button press** | Tap/down | Scale(0.97), subtle shadow reduction | 100ms |
| **Card hover** | Desktop hover | Slight translateY(-2px), shadow increase (lg), border accent glow | 200ms ease |
| **Tab indicator** | Tab switch | Underline/pill slides to active tab with spring | 300ms spring |
| **Skeleton** | Content loading | Shimmer gradient sweep left-to-right | 1.5s loop |
| **Pull to refresh** | Mobile feed | Spinner icon, haptic at threshold | 400ms |

### 7.3 Gestures (Mobile)

| Gesture | Action |
|---------|--------|
| **Swipe up** | Next reel (reels player) |
| **Swipe down** | Previous reel / pull to refresh (feed) |
| **Tap left side** | Pause/play (reels) |
| **Tap right side** | Open movie details (reels) |
| **Long press** | Mute/unmute (reels), context menu (feed items) |
| **Double tap** | Like (reels, feed items) — with heart burst animation |
| **Pinch** | Close full-screen media |
| **Swipe back** | Navigate back (from left edge) |

---

## 8. Empty, Loading & Error States

### 8.1 Systematic Approach

Every data-driven component must handle all four states:

```
┌──────────────────────────────────────┐
│  Visual State Machine                │
│                                      │
│  ┌─────────┐  ┌──────────┐           │
│  │ Loading │→ │  Empty   │           │
│  │ (skeleton) │  (illustration)│      │
│  └─────────┘  └──────────┘           │
│       │            │                 │
│       ▼            ▼                 │
│  ┌─────────┐  ┌──────────┐           │
│  │  Data   │  │  Error   │           │
│  │ (content)│  │ (message + retry)│   │
│  └─────────┘  └──────────┘           │
└──────────────────────────────────────┘
```

### 8.2 Empty State Illustrations

Use simple inline SVG illustrations (or Lucide icons) for:

| Context | Illustration | Message | CTA |
|---------|-------------|---------|-----|
| Empty Home Feed (new user) | 🎬 + "No following" | "Follow some movie lovers to see their content here" | [Explore trending] |
| No search results | 🔍 + "No results" | "We couldn't find anything for that" | [Try different search] |
| Empty watchlist | 📋 + "Nothing saved" | "Your watchlist is empty" | [Discover movies] |
| Empty diary | 📓 + "No movies logged" | "Start tracking what you watch" | [Browse movies] |
| Empty notifications | 🔔 + "All caught up" | "You'll see your notifications here" | — |
| Empty community feed | 🗣️ "No discussions yet" | "Be the first to start a conversation" | [Start discussion] |
| Movie not found | 🎥 + "404" | "This movie doesn't exist in our database" | [Search again] |

### 8.3 Loading States

- **Primary**: Skeleton shimmer placeholders matching content layout
- **Secondary**: Minimal spinner (for button actions, inline refreshes)
- **Page-level**: Full skeleton matching page structure (hero placeholder, grid outlines, text line placeholders)

### 8.4 Error States

| Type | UI | Action |
|------|-----|--------|
| **Network error** | Toast: "No internet connection" + inline retry on affected content | Retry button |
| **API error** | Inline error card: "Something went wrong" + contextual detail | Retry button |
| **Rate limited** | Toast: "Too many requests. Please wait." | Disable action for cooldown |
| **Auth required** | Modal: "Sign in to do that" | Login modal |
| **404 (page)** | Full-page: illustration + message + search/navigation | [Go Home] |
| **500 (server)** | Full-page: "We'll be back soon" + estimated time | [Refresh] |

---

## 9. Component File Structure

```
components/
├── layout/
│   ├── AppShell.tsx
│   ├── Sidebar.tsx            (client — interactive toggle)
│   ├── BottomTabBar.tsx       (client — navigation state)
│   ├── SidebarNav.tsx
│   └── BottomTabBarItem.tsx
│
├── feed/
│   ├── FeedContainer.tsx      (client — infinite scroll logic)
│   ├── FeedTabs.tsx           (client — tab switching)
│   ├── ContentUnit.tsx        (renders correct card by type)
│   ├── ReelPreviewCard.tsx
│   ├── ReviewCard.tsx
│   ├── ReviewCardCompact.tsx
│   ├── ReviewCardRich.tsx
│   ├── DiscussionCard.tsx
│   └── PostCard.tsx
│
├── movies/
│   ├── MovieHero.tsx
│   ├── MoviePoster.tsx
│   ├── MovieInfo.tsx
│   ├── MovieCast.tsx
│   ├── MovieSynopsis.tsx
│   ├── MovieStreaming.tsx
│   ├── MovieActions.tsx       (watchlist, rate, review, share buttons)
│   ├── MovieCard.tsx          (reusable card for grids/lists)
│   ├── MovieGrid.tsx
│   └── RatingRing.tsx         (animated SVG rating)
│
├── reels/
│   ├── ReelsPlayer.tsx        (client — full-screen player)
│   ├── ReelOverlay.tsx        (actions overlay on video)
│   ├── ReelCaption.tsx
│   └── ReelThumbnail.tsx
│
├── profile/
│   ├── ProfileHeader.tsx
│   ├── ProfileTabs.tsx
│   ├── ProfileStats.tsx
│   └── ProfileAvatar.tsx
│
├── search/
│   ├── SearchPage.tsx
│   ├── SearchBar.tsx
│   ├── SearchTabs.tsx
│   ├── RecentSearches.tsx
│   └── SearchResults.tsx
│
├── library/
│   ├── LibraryPage.tsx
│   ├── LibraryTabs.tsx
│   ├── WatchlistGrid.tsx
│   ├── DiaryList.tsx
│   └── CollectionsGrid.tsx
│
├── community/
│   ├── CommunityHeader.tsx
│   ├── CommunityFeed.tsx
│   └── CommunityCard.tsx
│
├── notifications/
│   ├── NotificationsList.tsx
│   └── NotificationItem.tsx
│
├── review/
│   ├── ReviewComposer.tsx     (client — full form)
│   ├── MovieSearch.tsx        (client — typeahead)
│   ├── RatingInput.tsx
│   └── CreateActionSheet.tsx  (client — bottom sheet)
│
├── auth/
│   ├── AuthModal.tsx
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   └── OnboardingFlow.tsx
│
├── ui/
│   ├── Skeleton.tsx           (domain-specific skeleton variants)
│   ├── EmptyState.tsx
│   ├── ErrorState.tsx
│   ├── GradientButton.tsx     (Mantine Button with gradient variant)
│   ├── GradientText.tsx
│   ├── LoadingSpinner.tsx
│   └── AvatarGroup.tsx        (stacked avatars)
│
└── shared/
    ├── UserAvatar.tsx
    ├── ActionBar.tsx           (like, comment, share buttons)
    ├── Badge.tsx
    ├── VerifiedBadge.tsx
    └── HorizontalScroll.tsx    (shared horizontal carousel container)

lib/
├── api/
│   ├── movies.ts
│   ├── feed.ts
│   ├── reviews.ts
│   ├── reels.ts
│   ├── auth.ts
│   ├── users.ts
│   ├── notifications.ts
│   ├── search.ts
│   └── communities.ts
├── hooks/
│   ├── useInfiniteScroll.ts
│   ├── useIntersectionObserver.ts
│   ├── useAuth.ts
│   ├── useLike.ts
│   ├── useFollow.ts
│   └── useDebouncedSearch.ts
├── utils/
│   ├── cn.ts
│   ├── formatDate.ts
│   ├── formatNumber.ts
│   └── ratingUtils.ts
└── constants/
    ├── routes.ts
    ├── notifications.ts
    └── emptyStates.ts
```

---

## 10. Responsive Behavior Summary

| Component | Mobile (<768px) | Tablet (768-1024px) | Desktop (1024px+) |
|-----------|----------------|---------------------|-------------------|
| **Navigation** | Bottom tab bar (5 items) | Bottom tab bar | Left sidebar (240px / 64px collapsed) |
| **Feed** | Single column, full-width | Single column, max 640px | Single column, max 680px (sidebar beside) |
| **Movie Grid** | 2 columns | 3 columns | 4 columns |
| **Search Results** | Single column list | 2-column grid | 3-column grid |
| **Profile** | Single column | 2-column stats row | 2-column with wider content |
| **Movie Details** | Vertical sections, 200px hero | Collapsible hero | Staggered immersive, full hero |
| **Reels Player** | Full-screen | Full-screen | Full-screen (max 480px width centered) |
| **Modals/Sheets** | Full-screen sheet | Centered modal (max 480px) | Centered modal (max 480px) |
| **Create ActionSheet** | Bottom sheet (full-width) | Bottom sheet (max 480px) | Bottom sheet (max 480px) + sidebar |

---

## 11. Animation & Transition Specifications

### 11.1 CSS Custom Properties for Animation

```css
:root {
  --ease-cine: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --duration-slow: 400ms;
  --duration-page: 300ms;
}
```

### 11.2 Framer Motion / CSS Animation Patterns

| Pattern | CSS / Config |
|---------|-------------|
| **Page fade in** | `opacity: 0 → 1`, `translateY(8px) → 0`, 300ms, `--ease-cine` |
| **Card spring hover** | `scale: 1 → 1.02`, `box-shadow: sm → lg`, 200ms spring |
| **Like burst** | Mantine-style or custom keyframes: scale 1→1.3→1 with color transition |
| **Skeleton shimmer** | `@keyframes shimmer { 0% {background-position: -200%} 100% {background-position: 200%} }` |
| **Reel swipe** | Framer Motion: `drag="y"`, `onDragEnd` with velocity threshold, spring transition |
| **Modal backdrop** | `opacity 0 → 1` + `scale(0.95 → 1)` with spring |
| **Notification badge** | Pulse animation on new notification, scale 1→1.2→1 |

---

## 12. Design Decisions Record

Key decisions captured during design process:

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Dark-first | Yes | Cinema apps are consumed in dark environments. Content pops more. Industry standard (Netflix, TMDB, Letterboxd). |
| Purple accent | Violet range | Blue is overused in movie apps. Purple communicates creativity, night, and social energy. |
| Serif headings | Instrument Serif | Differentiates from every generic social app. Evokes cinema posters and classic Hollywood. |
| 5-tab nav (mobile) | Home, Search, Create, Notifications, Profile | Proven social app pattern. "Create" in center is highest-impact placement. |
| Browse-first auth | No signup required to browse | Maximizes acquisition. Product sells itself before asking for commitment. |
| Hybrid feed tabs | Following + For You | Gives users social control (Following) AND algorithmic discovery (For You). |
| Split review format | Short=compact, Long=rich | Accommodates both quick ratings and deep analysis. Each format optimizes for its use case. |
| Staggered movie page | Immersive hero + horizontal carousels | Maximum visual impact for the hero. Carousels enable fast content exploration. |
| Reels dual presence | In-feed + full-screen player | Feed provides discovery context. Full-screen gives immersive binge experience. |
| Deferred stories | Phase 2 | High complexity (24h expiry, camera, stickers, polls). Core features first. |

---

## 13. Future-Proofing Notes

Items marked as Phase 2+ that the design should accommodate:

- **Stories**: Stories ring component can slot above the Feed tabs row. Composer extends the Create action sheet.
- **Messaging**: Dedicated messages route (`/messages`). DM list accessible from Profile → Message button. Chat bubbles in a standard chat layout.
- **Live streaming**: Treat as a Reel variant with "LIVE" badge. Player UI adds live chat overlay.
- **Monetization**: Premium badges, subscription CTAs slot into Profile page. Sponsored content cards slot into Feed with "Sponsored" label.
- **NFT collectibles**: Add a "Collectibles" tab to Profile. Grid display of digital collectible cards.
- **Watch parties**: Add "Watch Party" button to Movie Details. Synchronized player UI with chat side panel.
- **Audio spaces**: Treat as a Community sub-feature. Voice channel UI with speaker avatars.

---

*End of Design Specification — CineSphere v0.1*

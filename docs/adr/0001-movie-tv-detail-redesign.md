# ADR 0001: Movie & TV Detail Page Redesign — Structural Decisions

**Status**: Accepted  
**Date**: 2026-07-28  
**Context**: Grilling session resulting from a product-design brief to redesign Movie and TV detail pages. The brief demanded premium UI (inspired by Linear/Vercel/Apple/Arc), a fix for overlapped video controls, and a unique non-Netflix identity while preserving all existing business logic.

## Decision 1: Extract selectors from StreamPlayer modal

The season, episode, and streaming provider selectors currently live inside the fullscreen StreamPlayer modal's bottom controls bar, where they overlap the iframe progress bar when visible. We extract them to **page-level UI components positioned above the video player**.

Layout order becomes: Selector Bar (season · episode · provider) → Video Player → Progress Bar.

This completely eliminates the overlap problem and decouples *browsing/selection* from *playback*.

## Decision 2: Dual episode-selection UX

We support two complementary patterns:
- **Inline compact bar**: Persistent row above the player showing current S/E with prev/next arrows for frictionless watching.
- **Rich picker modal**: Triggered by a "Browse Episodes" button, showing thumbnails, overviews, ratings, and air dates for deliberate browsing.

Both already exist in the codebase (StreamPlayer's bottom controls + EpisodePicker modal) — we extract and polish rather than rebuild.

## Decision 3: Split hero into two tiers

The single 85vh `MovieHero` block is split:
1. **Backdrop hero**: Full-bleed backdrop, floating poster, title, year, rating, play/trailer buttons only.
2. **Compact action bar**: Immediately below the hero — watchlist, favorite, share, trailer replay, streaming provider chips, and a 2-line overview excerpt.

This gives the hero cinematic breathing room while keeping all interactive controls accessible without scrolling.

## Decision 4: Honest player features

Since all streaming sources are third-party iframe embeds (VidSrc, Embed.su, etc.) with no controllable JS API, we implement only features the embed supports:
- Loading/buffering indicator
- Clean container with rounded corners
- Prev/next episode
- Theater mode toggle (normal ↔ wide container)
- Keyboard shortcuts (Esc=close, ←/→=prev/next episode)
- Auto-hide controls bar

We do **not** add fake quality/subtitle/speed selectors that cannot function — misleading UI damages trust.

## Decision 5: Remove RightSidebar

The `RightSidebar` component duplicates data already present in the hero, action bar, and Overview tab (community score, watchlist count, likes, trending rank, genres, mock community posts). Removing it eliminates mock-data staleness, reduces visual noise, and lets the main content area breathe wider. Quick facts and community score move into the Overview tab.

## Consequences

- **Positive**: Cleaner information hierarchy, no overlapping controls, faster page load (one fewer component tree), more whitespace, unique visual identity.
- **Negative**: Mobile users lose the floating sidebar button — the community score and quick facts are now one scroll deeper in the Overview tab.
- **Migration**: Existing `RightSidebar` consumers (movie + TV pages) need their props unwired; no data layer changes required.

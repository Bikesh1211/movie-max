# Content-Based Filtering Recommendation Algorithm

## Overview

The recommendation system in CineSphere uses a **Content-Based Filtering (CBF)** approach to suggest movies and TV shows to users. Unlike collaborative filtering (which relies on the behavior of similar users), content-based filtering analyzes the properties of items the user has previously enjoyed and recommends items with similar characteristics.

**File**: `lib/recommendations/content-based-engine.ts`

---

## Algorithm Name

**Content-Based Filtering with Weighted Multi-Factor Scoring**

---

## Methodology

The algorithm operates in four stages:

1. **Taste Profile Construction** — Analyze the user's watch history to build a preference model
2. **Candidate Retrieval** — Fetch potential recommendations from TMDB using multiple discovery strategies
3. **Multi-Factor Scoring** — Score each candidate across three weighted dimensions
4. **Selection & Explanation** — Return the highest-scored result with a human-readable explanation

---

### Stage 1: Taste Profile Construction

**Input**: User ID

**Process**:
1. Query all `userMovieEntries` where `status = "watched"` and `rating IS NOT NULL`
2. For each highly-rated entry (`rating >= 4` on a 1-5 scale), add its genres to the **preferred genres set**
3. Compute a **genre weight** for each genre by averaging the user's ratings across all movies in that genre
4. Sort genres by weight and retain the top 5 as the user's **top genres**

**Output**:
- `preferredGenreIds`: Set of genre IDs from movies the user rated 4 or 5
- `genreWeights`: Map of genre ID → average user rating for that genre
- `watchedIds`: Set of movie IDs already watched (to exclude from recommendations)
- `topGenres`: Ordered list of the user's top 5 genres by average rating

**Pseudocode**:
```
function buildTasteProfile(userId):
    entries = SELECT movieId, rating FROM userMovieEntries
             WHERE userId = userId AND status = "watched" AND rating IS NOT NULL
    
    for each entry in entries:
        movie = SELECT genres FROM movies WHERE id = entry.movieId
        watchedIds.add(entry.movieId)
        
        if entry.rating >= 4:
            for each genre in movie.genres:
                preferredGenreIds.add(genre.id)
        
        for each genre in movie.genres:
            genreWeights[genre.id] += entry.rating
            genreCounts[genre.id] += 1
    
    // Compute average rating per genre
    for each genreId in genreWeights:
        genreWeights[genreId] /= genreCounts[genreId]
    
    // Sort by weight, take top 5
    topGenres = sort(genreWeights by value descending).take(5)
    
    return { preferredGenreIds, genreWeights, watchedIds, topGenres, watchedCount: entries.length }
```

---

### Stage 2: Candidate Retrieval

**Input**: Taste profile + optional filters (type, genre)

**Process**:
Candidates are fetched from two TMDB API sources:

| Source | Endpoint | Purpose | Count |
|--------|----------|---------|-------|
| **Genre Discover** | `discover/movie` or `discover/tv` | Movies in the user's preferred genres, sorted by vote average | Up to 40 per type |
| **Trending** | `trending/{movie,tv}/week` | Currently popular content | Up to 20 per type |

**Filters applied**:
- Already-watched movies are excluded
- Optional `type` filter (`movie`, `tv`, or `any`)
- Optional `genre` filter (comma-separated genre IDs)

**If no taste profile exists** (new user with no history): Falls back to random TMDB discover pages weighted by popularity.

**Pseudocode**:
```
function fetchCandidates(profile, filters):
    seen = Set()
    candidates = []
    
    for mediaType in determineTypes(filters.type):
        // Fetch from discover endpoint using top genres
        genreParams = { with_genres: profile.topGenres(3), sort_by: "vote_average.desc" }
        for page in [1, 2]:
            results = GET discover/{mediaType}?{genreParams}&page={page}
            for item in results:
                if item.id not in seen and item.id not in profile.watchedIds:
                    candidates.add(mapToCandidate(item, mediaType))
                    seen.add(item.id)
        
        // Fetch from trending endpoint
        results = GET trending/{mediaType}/week
        for item in results:
            if item.id not in seen and item.id not in profile.watchedIds:
                candidates.add(mapToCandidate(item, mediaType))
                seen.add(item.id)
    
    // Apply optional genre filter
    if filters.genre:
        candidates = candidates where genre_ids overlaps filters.genre
    
    return candidates
```

---

### Stage 3: Multi-Factor Scoring

Each candidate is scored across three dimensions. Scores are normalized to a 0-100 scale.

#### Scoring Formula

```
TotalScore = (0.50 × GenreOverlapScore) + (0.30 × RatingScore) + (0.20 × PopularityScore)
```

#### Factor Breakdown

| Factor | Weight | Formula | Rationale |
|--------|--------|---------|-----------|
| **Genre Overlap** | **0.50** | `(matchingGenres / candidateGenreCount) × 100` | The strongest signal — users consistently prefer specific genres |
| **TMDB Rating** | **0.30** | `(vote_average / 10) × 100` | Objective quality signal from the global TMDB community |
| **Popularity** | **0.20** | `(popularity / maxPopularityInSet) × 100` | Social proof — popular items are more likely to be relevant |

#### Weight Justification

- **Genre overlap (50%)**: Genre preference is the most stable and predictive signal in movie taste. Users who enjoy Drama are likely to enjoy other Dramas. This weight reflects the primacy of genre in content-based filtering.

- **TMDB rating (30%)**: The global rating provides an objective quality filter. A movie matching the user's genres but with a low rating is less likely to be enjoyable. This weight balances personal taste with objective quality.

- **Popularity (20%)**: Popularity ensures discoverability and surface-level relevance. It acts as a tiebreaker and helps surface content the user might have heard of. A lower weight prevents the algorithm from always recommending the most popular content regardless of taste match.

**Pseudocode**:
```
function scoreCandidates(candidates, profile):
    maxPopularity = max(candidates.popularity)
    
    for candidate in candidates:
        matchingGenres = candidate.genre_ids ∩ profile.preferredGenreIds
        genreOverlapScore = (matchingGenres.length / candidate.genre_ids.length) × 100
        
        ratingScore = (candidate.vote_average / 10) × 100
        
        popularityScore = (candidate.popularity / maxPopularity) × 100
        
        totalScore = 0.50 × genreOverlapScore
                   + 0.30 × ratingScore
                   + 0.20 × popularityScore
    
    return sort(candidates by totalScore descending)
```

---

### Stage 4: Selection & Explanation

The highest-scoring candidate is returned along with algorithm metadata.

**Output**:
```json
{
  "id": 550,
  "title": "Fight Club",
  "type": "movie",
  "algorithm": {
    "name": "Content-Based Filtering",
    "totalScore": 85.3,
    "genreMatchScore": 90.0,
    "ratingScore": 84.0,
    "popularityScore": 78.2,
    "explanation": "Matches your taste in Drama, Thriller",
    "candidatesConsidered": 47,
    "basedOn": {
      "watchedCount": 23,
      "topGenres": ["Drama", "Thriller", "Action"]
    }
  }
}
```

The **explanation** is generated dynamically:
- If the top result shares genres with the user's preferred set: `"Matches your taste in {genre1}, {genre2}"`
- If no genre overlap but the user has history: `"Based on your interest in {genre1}, {genre2}"`
- If no user history exists: `"Trending this week"`

---

## Data Flow Diagram

```
┌──────────────┐     ┌─────────────────────┐     ┌──────────────────┐
│              │     │                     │     │                  │
│  User marks  │────>│  userMovieEntries   │────>│  Taste Profile   │
│  movie as    │     │  (PostgreSQL)       │     │  Builder         │
│  watched     │     │                     │     │                  │
│              │     └─────────────────────┘     └────────┬─────────┘
└──────────────┘                                         │
                                                          │ preferredGenreIds
                                                          ▼
┌──────────────┐     ┌─────────────────────┐     ┌──────────────────┐
│              │     │                     │     │                  │
│  TMDB API    │────>│  Candidate          │────>│  Genre Discover  │
│  (External)  │     │  Fetcher            │     │  + Trending      │
│              │     │                     │     │                  │
└──────────────┘     └────────┬────────────┘     └──────────────────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │                     │
                    │  Multi-Factor       │
                    │  Scorer            │
                    │                     │
                    │  0.50 × Genre       │
                    │  0.30 × Rating      │
                    │  0.20 × Popularity  │
                    │                     │
                    └────────┬────────────┘
                             │
                             ▼
                    ┌─────────────────────┐
                    │                     │
                    │  Top Result +       │
                    │  Algorithm Metadata │───> Response
                    │                     │
                    └─────────────────────┘
```

---

## Fallback Strategy

When a user has **no watch history** (e.g., new user who hasn't rated anything):
1. The algorithm calls `getFallbackRecommendation()`
2. It randomly selects a page (1-500) from TMDB's `discover/{movie,tv}` endpoint sorted by popularity
3. If a genre filter is provided, it applies `with_genres` to the query
4. This ensures every user sees a recommendation, even with no personal history

---

## Complexity Analysis

| Stage | Time Complexity | Space Complexity | Notes |
|-------|----------------|------------------|-------|
| Taste Profile | O(W + M) | O(G) | W = watched entries, M = movie lookups, G = unique genres |
| Candidate Fetching | O(C × N) | O(C) | C = candidates per endpoint, N = number of endpoints |
| Scoring | O(C × G) | O(C) | C = candidates, G = genres per candidate |
| **Overall** | **O(W + C)** | **O(C + G)** | Linear in all inputs — highly scalable |

---

## Edge Cases

| Scenario | Handling |
|----------|----------|
| **User has no watched movies** | Falls back to TMDB trending/popular with applied filters |
| **User has watched movies but no high ratings** | Uses genre weights from all ratings (not just >= 4) for scoring, but preferredGenres will be empty — genre overlap score is 0, result relies on rating + popularity |
| **No candidates match the genre filter** | Returns error: "Couldn't find anything. Try different filters." |
| **TMDB API is down** | Each fetch is wrapped in try/catch — returns error after 5 retry attempts |
| **Duplicate candidates across endpoints** | Deduplicated by movie ID using a Set |
| **TV show genre IDs differ from movie genre IDs** | Both sets are mapped via GENRE_NAMES constant; TV-specific genres (e.g., 10759-10768) are included |

---

## API Reference

**Endpoint**: `GET /api/recommendations/random`

**Parameters**:
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `type` | `"any" \| "movie" \| "tv"` | `"any"` | Media type filter |
| `genre` | `string \| null` | `null` | Comma-separated TMDB genre IDs |

**Response** (200):
```json
{
  "data": {
    "id": 550,
    "title": "Fight Club",
    "poster_path": "/path.jpg",
    "backdrop_path": "/path.jpg",
    "overview": "A ticking-love bomb...",
    "vote_average": 8.4,
    "year": "1999",
    "genre_ids": [18, 53],
    "type": "movie",
    "algorithm": { "... algorithm metadata ..." }
  },
  "algorithm": { "... algorithm metadata ..." }
}
```

**Error Response** (500):
```json
{
  "error": "Couldn't find a recommendation. Try different filters."
}
```

---

## Comparison with Alternative Approaches

| Approach | Pros | Cons |
|----------|------|------|
| **Content-Based (chosen)** | Simple, explainable, no cold-start (uses item metadata), privacy-friendly (no social data required) | Limited serendipity — always recommends within user's known preferences |
| Collaborative Filtering | Finds unexpected connections between users and items | Cold-start problem for new users/items, computationally expensive, requires dense interaction data |
| Hybrid | Combines best of both | More complex to implement and maintain |
| LLM-based | Can understand natural language mood descriptions | Slow, expensive, non-deterministic, hard to document reproducibly |
| Random | Simple, maximizes serendipity | No personalization — poor relevance |

---

---

# TMDB Similar Movies Algorithm

## Overview

The **Search a Movie** tab on the Recommend Movie page uses TMDB's built-in **Similar Movies** endpoint to find movies related to a user-selected title. This is a separate algorithm from the Content-Based Filtering used in the By Mood tab — it operates on a single seed movie rather than the user's entire watch history.

**File**: `app/api/movies/[id]/similar/route.ts` (API proxy)  
**TMDB Endpoint**: `GET /movie/{movie_id}/similar`

---

## Algorithm Name

**TMDB Similar Movies (Collaborative + Metadata Hybrid)**

---

## Methodology

When a user searches for a movie and selects it, the system:

1. Sends the selected movie's TMDB ID to `/api/movies/{id}/similar`
2. TMDB's internal engine computes similarity across multiple dimensions
3. Returns up to 12 similar movie results
4. Results are displayed in a horizontal scroll row

The TMDB Similar Movies endpoint uses a **proprietary hybrid algorithm** that combines:

| Factor | Type | Description |
|--------|------|-------------|
| **Genre Overlap** | Content-based | Movies sharing the same genre classification |
| **Keyword Similarity** | Content-based | Overlap in descriptive keywords (e.g., "superhero", "neo-noir", "time travel") |
| **Cast Overlap** | Content-based | Shared actors between the seed movie and candidates |
| **Crew Overlap** | Content-based | Shared directors, writers, producers |
| **User Viewing Patterns** | Collaborative | "Users who watched X also watched Y" — anonymized co-viewing data from TMDB's platform |
| **User Rating Patterns** | Collaborative | "Users who rated X highly also rated Y highly" |

TMDB does not publicly disclose the exact weightings of these factors, but the endpoint is widely used and considered the industry standard for movie similarity.

---

## Data Flow

```
┌──────────────┐     ┌──────────────────────────┐     ┌──────────────────┐
│              │     │                          │     │                  │
│  User types  │────>│  Search API              │────>│  Dropdown shows  │
│  movie name  │     │  /api/search?type=movie  │     │  matching movies │
│              │     │                          │     │                  │
└──────────────┘     └──────────────────────────┘     └────────┬─────────┘
                                                               │ user selects
                                                               ▼
┌──────────────┐     ┌──────────────────────────┐     ┌──────────────────┐
│              │     │                          │     │                  │
│  TMDB API    │────>│  /api/movies/{id}/similar│────>│  Horizontal      │
│  (External)  │     │  (proxied)               │     │  scroll row of   │
│              │     │                          │     │  similar movies  │
└──────────────┘     └──────────────────────────┘     └──────────────────┘
```

---

## API Reference

**Endpoint**: `GET /api/movies/[id]/similar`

**Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | `number` (path) | TMDB movie ID of the seed movie |

**Response** (200):
```json
{
  "data": [
    {
      "id": 155,
      "title": "The Dark Knight",
      "poster_path": "/qJ2tW6WMUDux911BytUEMq3fAap.jpg",
      "release_date": "2008-07-16",
      "vote_average": 8.5
    }
  ]
}
```

---

## Why TMDB Similar Movies?

| Consideration | Assessment |
|---------------|------------|
| **Accuracy** | TMDB's algorithm is battle-tested across millions of users and movies |
| **Latency** | Single API call, typically <500ms |
| **Maintenance** | Zero — TMDB maintains the similarity model; we just proxy the endpoint |
| **Documentation** | Fully documented at https://developer.themoviedb.org/docs |
| **Determinism** | Results are deterministic for a given movie — consistent and reproducible |

---

## References

1. Pazzani, M. J., & Billsus, D. (2007). *Content-based recommendation systems*. The Adaptive Web, 325-341.
2. Lops, P., de Gemmis, M., & Semeraro, G. (2011). *Content-based recommender systems: State of the art and trends*. Recommender Systems Handbook, 73-105.
3. TMDB API Documentation — https://developer.themoviedb.org/docs
4. TMDB Similar Movies Endpoint — https://developer.themoviedb.org/reference/movie-similar

1. Pazzani, M. J., & Billsus, D. (2007). *Content-based recommendation systems*. The Adaptive Web, 325-341.
2. Lops, P., de Gemmis, M., & Semeraro, G. (2011). *Content-based recommender systems: State of the art and trends*. Recommender Systems Handbook, 73-105.
3. TMDB API Documentation — https://developer.themoviedb.org/docs

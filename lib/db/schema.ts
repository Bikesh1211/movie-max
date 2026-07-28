import {
  pgSchema,
  pgTable,
  text,
  integer,
  real,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";

import { createId } from "@paralleldrive/cuid2";

const moviemax = pgSchema("moviemax");

// ─── Helpers ───
const timestamps = {
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ─── Users (synced from Clerk) ───
export const users = moviemax.table("users", {
  id: text("id").primaryKey(),
  clerkId: text("clerk_id").unique().notNull(),
  username: text("username").unique().notNull(),
  displayName: text("display_name").notNull(),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  bannerUrl: text("banner_url"),
  isCreator: boolean("is_creator").notNull().default(false),
  email: text("email").notNull(),
  onboardingCompletedAt: timestamp("onboarding_completed_at"),
  ...timestamps,
});

// ─── User Preferences (key-value store) ───
export const userPreferences = moviemax.table(
  "user_preferences",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    value: jsonb("value").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.key] }),
  }),
);

// ─── Movies (cached from TMDB) ───
export const movies = moviemax.table("movies", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
  overview: text("overview"),
  posterPath: text("poster_path"),
  backdropPath: text("backdrop_path"),
  releaseDate: text("release_date"),
  voteAverage: real("vote_average").notNull().default(0),
  runtime: integer("runtime"),
  genres: jsonb("genres").$type<{ id: number; name: string }[]>(),
  trailerKey: text("trailer_key"),
  trailerName: text("trailer_name"),
  adult: boolean("adult").notNull().default(false),
  certification: text("certification"),
  ...timestamps,
});

// ─── Reviews ───
export const reviews = moviemax.table("reviews", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  movieId: integer("movie_id")
    .notNull()
    .references(() => movies.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  rating: integer("rating").notNull(),
  likes: integer("likes").notNull().default(0),
  ...timestamps,
});

// ─── Posts (reels, discussions, trailers) ───
export const posts = moviemax.table("posts", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type", { enum: ["reel", "discussion", "trailer"] }).notNull(),
  // Reel fields
  videoUrl: text("video_url"),
  thumbnailUrl: text("thumbnail_url"),
  // Discussion fields
  title: text("title"),
  // Trailer fields
  trailerKey: text("trailer_key"),
  trailerName: text("trailer_name"),
  trailerSite: text("trailer_site").notNull().default("YouTube"),
  // Shared
  caption: text("caption"),
  movieId: integer("movie_id").references(() => movies.id, {
    onDelete: "set null",
  }),
  likes: integer("likes").notNull().default(0),
  ...timestamps,
});

// ─── Watchlist Items ───
export const watchlistItems = moviemax.table(
  "watchlist_items",
  {
    id: text("id")
      .primaryKey()
      .$default(() => createId()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    notes: text("notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    userMovieIdx: uniqueIndex("watchlist_user_movie_idx").on(
      table.userId,
      table.movieId,
    ),
  }),
);

// ─── Diary Entries ───
export const diaryEntries = moviemax.table("diary_entries", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  movieId: integer("movie_id")
    .notNull()
    .references(() => movies.id, { onDelete: "cascade" }),
  rating: integer("rating"),
  review: text("review"),
  watchedAt: timestamp("watched_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── User Movie Entries (unified watchlist + diary) ───
export const userMovieEntries = moviemax.table(
  "user_movie_entries",
  {
    id: text("id")
      .primaryKey()
      .$default(() => createId()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    status: text("status", {
      enum: ["plan_to_watch", "watching", "watched"],
    }).notNull().default("plan_to_watch"),
    rating: integer("rating"),
    watchedAt: timestamp("watched_at"),
    review: text("review"),
    isPrivate: boolean("is_private").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userMovieIdx: uniqueIndex("user_movie_entries_user_movie_idx").on(
      table.userId,
      table.movieId,
    ),
  }),
);

// ─── Favorite Movies (curated) ───
export const favoriteMovies = moviemax.table(
  "favorite_movies",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    order: integer("order").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.movieId] }),
  }),
);

// ─── Favorite People (actors & directors) ───
export const favoritePeople = moviemax.table(
  "favorite_people",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    personId: text("person_id").notNull(),
    personName: text("person_name").notNull(),
    personImage: text("person_image"),
    role: text("role", { enum: ["actor", "director"] }).notNull(),
    order: integer("order").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.personId] }),
  }),
);

// ─── Follows ───
export const follows = moviemax.table(
  "follows",
  {
    followerId: text("follower_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    followingId: text("following_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.followerId, table.followingId] }),
  }),
);

// ─── Likes (polymorphic) ───
export const likes = moviemax.table(
  "likes",
  {
    id: text("id")
      .primaryKey()
      .$default(() => createId()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetType: text("target_type", { enum: ["review", "comment", "post", "matchup", "reel"] }).notNull(),
    targetId: text("target_id").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    userTargetIdx: uniqueIndex("likes_user_target_idx").on(
      table.userId,
      table.targetType,
      table.targetId,
    ),
  }),
);

// ─── Comments (polymorphic) ───
export const comments = moviemax.table("comments", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  targetType: text("target_type", { enum: ["review", "post", "matchup", "reel"] }).notNull(),
  targetId: text("target_id").notNull(),
  parentId: text("parent_id"),
  content: text("content").notNull(),
  ...timestamps,
});

// ─── Activity Events (social feed) ───
export const activityEvents = moviemax.table("activity_events", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  targetType: text("target_type"),
  targetId: text("target_id"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  userIdCreatedAtIdx: index("activity_events_user_id_created_at_idx").on(
    table.userId,
    table.createdAt,
  ),
  createdAtIdx: index("activity_events_created_at_idx").on(table.createdAt),
  metadataIdx: index("activity_events_metadata_idx")
    .using("gin", table.metadata),
}));

// ─── Conversations (movie recommendations between 2 users) ───
export const conversations = moviemax.table(
  "conversations",
  {
    id: text("id")
      .primaryKey()
      .$default(() => createId()),
    participant1Id: text("participant_1_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    participant2Id: text("participant_2_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lastMessageAt: timestamp("last_message_at").notNull().defaultNow(),
    lastMessagePreview: text("last_message_preview"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    participantPairIdx: uniqueIndex("conversations_participant_pair_idx").on(
      table.participant1Id,
      table.participant2Id,
    ),
  }),
);

// ─── Conversation Messages ───
export const conversationMessages = moviemax.table("conversation_messages", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  conversationId: text("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  senderId: text("sender_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type", { enum: ["movie", "text"] }).notNull(),
  movieId: integer("movie_id").references(() => movies.id, {
    onDelete: "set null",
  }),
  content: text("content"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Notifications ───
export const notifications = moviemax.table("notifications", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  senderId: text("sender_id").references(() => users.id, {
    onDelete: "set null",
  }),
  type: text("type").notNull(),
  title: text("title").notNull(),
  message: text("message"),
  link: text("link"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Battles (movie vs movie comparisons) ───
export const battles = moviemax.table("battles", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  expiresAt: timestamp("expires_at"),
  manuallyClosedAt: timestamp("manually_closed_at"),
  ...timestamps,
}, (table) => ({
  userIdIdx: index("battles_user_id_idx").on(table.userId),
}));

export const battleMatchups = moviemax.table("battle_matchups", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  battleId: text("battle_id")
    .notNull()
    .references(() => battles.id, { onDelete: "cascade" }),
  movieAId: integer("movie_a_id")
    .notNull()
    .references(() => movies.id, { onDelete: "cascade" }),
  movieBId: integer("movie_b_id")
    .notNull()
    .references(() => movies.id, { onDelete: "cascade" }),
  order: integer("order").notNull().default(0),
  likes: integer("likes").notNull().default(0),
  ...timestamps,
}, (table) => ({
  battleIdIdx: index("battle_matchups_battle_id_idx").on(table.battleId),
}));

export const battleVotes = moviemax.table("battle_votes", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  matchupId: text("matchup_id")
    .notNull()
    .references(() => battleMatchups.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  chosenMovieId: integer("chosen_movie_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  userMatchupIdx: uniqueIndex("battle_votes_user_matchup_idx").on(
    table.userId,
    table.matchupId,
  ),
  matchupIdIdx: index("battle_votes_matchup_id_idx").on(table.matchupId),
}));

// ─── Movie Quotes ───
export const movieQuotes = moviemax.table(
  "movie_quotes",
  {
    id: text("id")
      .primaryKey()
      .$default(() => createId()),
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    quote: text("quote").notNull(),
    character: text("character"),
    actor: text("actor"),
    sourceApi: text("source_api"),
    language: text("language").notNull().default("en"),
    ...timestamps,
  },
  (table) => ({
    movieIdIdx: index("movie_quotes_movie_id_idx").on(table.movieId),
    languageIdx: index("movie_quotes_language_idx").on(table.language),
  }),
);

// ─── TMDB Cache (API response cache) ───
export const tmdbCache = moviemax.table("tmdb_cache", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── User Stats (XP & gamification) ───
export const userStats = moviemax.table("user_stats", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  totalXp: integer("total_xp").notNull().default(0),
  currentLevel: integer("current_level").notNull().default(1),
  moviesWatched: integer("movies_watched").notNull().default(0),
  reviewsCount: integer("reviews_count").notNull().default(0),
  commentsCount: integer("comments_count").notNull().default(0),
  likesReceived: integer("likes_received").notNull().default(0),
  ...timestamps,
});

// ─── XP Logs (audit trail & anti-spam) ───
export const xpLogs = moviemax.table(
  "xp_logs",
  {
    id: text("id")
      .primaryKey()
      .$default(() => createId()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    actionType: text("action_type", {
      enum: ["watch", "rating", "review", "comment", "like_received"],
    }).notNull(),
    xpEarned: integer("xp_earned").notNull(),
    referenceType: text("reference_type").notNull(),
    referenceId: text("reference_id").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    userActionRefIdx: uniqueIndex("xp_logs_user_action_ref_idx").on(
      table.userId,
      table.actionType,
      table.referenceId,
    ),
    userIdIdx: index("xp_logs_user_id_idx").on(table.userId),
  }),
);

// ─── Genres (normalized from TMDB) ───
export const genres = moviemax.table("genres", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
});

// ─── Movie-Genre junction ───
export const movieGenres = moviemax.table(
  "movie_genres",
  {
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    genreId: integer("genre_id")
      .notNull()
      .references(() => genres.id, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.movieId, table.genreId] }),
    genreIdx: index("movie_genres_genre_idx").on(table.genreId),
  }),
);

// ─── Production Companies (studios + production companies from TMDB) ───
export const productionCompanies = moviemax.table("production_companies", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  logoPath: text("logo_path"),
  originCountry: text("origin_country"),
  isStudio: boolean("is_studio").notNull().default(false),
});

// ─── Movie-Company junction ───
export const movieCompanies = moviemax.table(
  "movie_companies",
  {
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    companyId: integer("company_id")
      .notNull()
      .references(() => productionCompanies.id, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.movieId, table.companyId] }),
    companyIdx: index("movie_companies_company_idx").on(table.companyId),
  }),
);

// ─── Collections (TMDB collections → franchises/series) ───
export const collections = moviemax.table("collections", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  posterPath: text("poster_path"),
  backdropPath: text("backdrop_path"),
  overview: text("overview"),
});

// ─── Movie-Collection junction ───
export const movieCollections = moviemax.table(
  "movie_collections",
  {
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    collectionId: integer("collection_id")
      .notNull()
      .references(() => collections.id, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.movieId, table.collectionId] }),
    collectionIdx: index("movie_collections_collection_idx").on(table.collectionId),
  }),
);

// ─── People (actors, directors, crew from TMDB) ───
export const people = moviemax.table("people", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  profilePath: text("profile_path"),
  biography: text("biography"),
  knownForDepartment: text("known_for_department"),
  popularity: real("popularity").notNull().default(0),
});

// ─── Movie Cast junction ───
export const movieCast = moviemax.table(
  "movie_cast",
  {
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    personId: integer("person_id")
      .notNull()
      .references(() => people.id, { onDelete: "cascade" }),
    character: text("character"),
    order: integer("order").notNull().default(0),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.movieId, table.personId, table.character] }),
    personCastIdx: index("movie_cast_person_idx").on(table.personId),
    movieCastIdx: index("movie_cast_movie_idx").on(table.movieId),
  }),
);

// ─── Movie Crew junction ───
export const movieCrew = moviemax.table(
  "movie_crew",
  {
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    personId: integer("person_id")
      .notNull()
      .references(() => people.id, { onDelete: "cascade" }),
    job: text("job").notNull(),
    department: text("department"),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.movieId, table.personId, table.job] }),
    personCrewIdx: index("movie_crew_person_idx").on(table.personId),
    movieCrewIdx: index("movie_crew_movie_idx").on(table.movieId),
    directorIdx: index("movie_crew_director_idx").on(table.personId, table.job),
  }),
);

// ─── Languages (ISO 639-1 lookup) ───
export const languages = moviemax.table("languages", {
  code: text("code").primaryKey(),
  name: text("name").notNull(),
  englishName: text("english_name").notNull(),
});

// ─── Movie-Language junction ───
export const movieLanguages = moviemax.table(
  "movie_languages",
  {
    movieId: integer("movie_id")
      .notNull()
      .references(() => movies.id, { onDelete: "cascade" }),
    languageCode: text("language_code")
      .notNull()
      .references(() => languages.code, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.movieId, table.languageCode] }),
    languageIdx: index("movie_languages_language_idx").on(table.languageCode),
  }),
);

// ─── Universes (curated: MCU, DC, MonsterVerse, etc.) ───
export const universes = moviemax.table("universes", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  name: text("name").notNull(),
  slug: text("slug").unique().notNull(),
  description: text("description"),
  logoUrl: text("logo_url"),
  bannerUrl: text("banner_url"),
  color: text("color"),
  ...timestamps,
});

// ─── Universe-Collections mapping ───
export const universeCollections = moviemax.table(
  "universe_collections",
  {
    universeId: text("universe_id")
      .notNull()
      .references(() => universes.id, { onDelete: "cascade" }),
    collectionId: integer("collection_id")
      .notNull()
      .references(() => collections.id, { onDelete: "cascade" }),
    order: integer("order").notNull().default(0),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.universeId, table.collectionId] }),
  }),
);

// ─── Movie Predictions (prediction league) ───
export const moviePredictions = moviemax.table("movie_predictions", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  movieId: integer("movie_id")
    .notNull()
    .references(() => movies.id, { onDelete: "cascade" }),
  opensAt: timestamp("opens_at").notNull().defaultNow(),
  closesAt: timestamp("closes_at").notNull(),
  resultsAt: timestamp("results_at"),
  actualImdb: real("actual_imdb"),
  actualRt: integer("actual_rt"),
  actualBoxOffice: real("actual_box_office"),
  status: text("status", {
    enum: ["open", "closed", "results"],
  })
    .notNull()
    .default("open"),
  ...timestamps,
}, (table) => ({
  movieIdx: uniqueIndex("movie_predictions_movie_idx").on(table.movieId),
}));

export const userPredictions = moviemax.table("user_predictions", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  predictionId: text("prediction_id")
    .notNull()
    .references(() => moviePredictions.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  predictedImdb: real("predicted_imdb"),
  predictedRt: integer("predicted_rt"),
  predictedBoxOffice: real("predicted_box_office"),
  totalScore: real("total_score"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}, (table) => ({
  userPredictionIdx: uniqueIndex("user_predictions_user_prediction_idx").on(
    table.predictionId,
    table.userId,
  ),
}));

// ─── Entity Follows (polymorphic follows for discovery entities) ───
export const entityFollows = moviemax.table(
  "entity_follows",
  {
    id: text("id")
      .primaryKey()
      .$default(() => createId()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    entityType: text("entity_type", {
      enum: ["universe", "collection", "company", "person", "genre"],
    }).notNull(),
    entityId: text("entity_id").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => ({
    userEntityIdx: uniqueIndex("entity_follows_user_entity_idx").on(
      table.userId,
      table.entityType,
      table.entityId,
    ),
    entityIdx: index("entity_follows_entity_idx").on(table.entityType, table.entityId),
  }),
);

// ─── Watch Parties ───
export const watchParties = moviemax.table("watch_parties", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  hostUserId: text("host_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  movieTvId: integer("movie_tv_id").notNull(),
  kind: text("kind", { enum: ["movie", "tv"] }).notNull(),
  season: integer("season"),
  episode: integer("episode"),
  status: text("status", { enum: ["active", "paused", "ended"] })
    .notNull()
    .default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const watchPartyParticipants = moviemax.table(
  "watch_party_participants",
  {
    id: text("id")
      .primaryKey()
      .$default(() => createId()),
    partyId: text("party_id")
      .notNull()
      .references(() => watchParties.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["invited", "joined", "left"] })
      .notNull()
      .default("invited"),
    joinedAt: timestamp("joined_at").notNull().defaultNow(),
  },
  (table) => ({
    partyParticipantIdx: uniqueIndex("watch_party_participant_idx").on(
      table.partyId,
      table.userId,
    ),
  }),
);

// ─── Party Messages ───
export const partyMessages = moviemax.table("party_messages", {
  id: text("id")
    .primaryKey()
    .$default(() => createId()),
  partyId: text("party_id")
    .notNull()
    .references(() => watchParties.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── Watch Progress (Continue Watching) ───
//
// One row per title per user, holding the furthest point reached. TV
// rows also carry the season/episode last opened so "resume" lands on
// the right episode rather than the series root.
//
// Artwork and title are denormalised from TMDB so the Continue Watching
// rail renders from a single query instead of one TMDB round-trip per
// card.
export const watchProgress = moviemax.table(
  "watch_progress",
  {
    id: text("id")
      .primaryKey()
      .$default(() => createId()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    mediaType: text("media_type", { enum: ["movie", "tv"] }).notNull(),
    mediaId: integer("media_id").notNull(),
    title: text("title").notNull(),
    posterPath: text("poster_path"),
    backdropPath: text("backdrop_path"),
    season: integer("season"),
    episode: integer("episode"),
    episodeTitle: text("episode_title"),
    stillPath: text("still_path"),
    positionSeconds: integer("position_seconds").notNull().default(0),
    durationSeconds: integer("duration_seconds"),
    completed: boolean("completed").notNull().default(false),
    ...timestamps,
  },
  (table) => ({
    userMediaIdx: uniqueIndex("watch_progress_user_media_idx").on(
      table.userId,
      table.mediaType,
      table.mediaId,
    ),
    recentIdx: index("watch_progress_recent_idx").on(
      table.userId,
      table.updatedAt,
    ),
  }),
);

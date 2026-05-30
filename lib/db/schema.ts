import {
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

// ─── Helpers ───
const timestamps = {
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ─── Users (synced from Clerk) ───
export const users = pgTable("users", {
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
export const userPreferences = pgTable(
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
export const movies = pgTable("movies", {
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
  ...timestamps,
});

// ─── Reviews ───
export const reviews = pgTable("reviews", {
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
export const posts = pgTable("posts", {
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
export const watchlistItems = pgTable(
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
export const diaryEntries = pgTable("diary_entries", {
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
export const userMovieEntries = pgTable(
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
export const favoriteMovies = pgTable(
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
export const favoritePeople = pgTable(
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
export const follows = pgTable(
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
export const likes = pgTable(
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
export const comments = pgTable("comments", {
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
export const activityEvents = pgTable("activity_events", {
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
export const conversations = pgTable(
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
export const conversationMessages = pgTable("conversation_messages", {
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
export const notifications = pgTable("notifications", {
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
export const battles = pgTable("battles", {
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

export const battleMatchups = pgTable("battle_matchups", {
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

export const battleVotes = pgTable("battle_votes", {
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
export const movieQuotes = pgTable(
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
export const tmdbCache = pgTable("tmdb_cache", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ─── User Stats (XP & gamification) ───
export const userStats = pgTable("user_stats", {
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
export const xpLogs = pgTable(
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

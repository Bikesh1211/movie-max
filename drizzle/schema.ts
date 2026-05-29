import { pgTable, foreignKey, text, jsonb, timestamp, integer, uniqueIndex, real, boolean, unique, primaryKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const activityEvents = pgTable("activity_events", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	type: text().notNull(),
	targetType: text("target_type"),
	targetId: text("target_id"),
	metadata: jsonb(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "activity_events_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const comments = pgTable("comments", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	targetType: text("target_type").notNull(),
	targetId: text("target_id").notNull(),
	parentId: text("parent_id"),
	content: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "comments_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const diaryEntries = pgTable("diary_entries", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	movieId: integer("movie_id").notNull(),
	rating: integer(),
	review: text(),
	watchedAt: timestamp("watched_at", { mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.movieId],
			foreignColumns: [movies.id],
			name: "diary_entries_movie_id_movies_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "diary_entries_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const likes = pgTable("likes", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	targetType: text("target_type").notNull(),
	targetId: text("target_id").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("likes_user_target_idx").using("btree", table.userId.asc().nullsLast().op("text_ops"), table.targetType.asc().nullsLast().op("text_ops"), table.targetId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "likes_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const movies = pgTable("movies", {
	id: integer().primaryKey().notNull(),
	title: text().notNull(),
	overview: text(),
	posterPath: text("poster_path"),
	backdropPath: text("backdrop_path"),
	releaseDate: text("release_date"),
	voteAverage: real("vote_average").default(0).notNull(),
	runtime: integer(),
	genres: jsonb(),
	trailerKey: text("trailer_key"),
	trailerName: text("trailer_name"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	senderId: text("sender_id"),
	type: text().notNull(),
	title: text().notNull(),
	message: text(),
	link: text(),
	isRead: boolean("is_read").default(false).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.senderId],
			foreignColumns: [users.id],
			name: "notifications_sender_id_users_id_fk"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "notifications_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const posts = pgTable("posts", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	type: text().notNull(),
	videoUrl: text("video_url"),
	thumbnailUrl: text("thumbnail_url"),
	title: text(),
	trailerKey: text("trailer_key"),
	trailerName: text("trailer_name"),
	trailerSite: text("trailer_site").default('YouTube').notNull(),
	caption: text(),
	movieId: integer("movie_id"),
	likes: integer().default(0).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.movieId],
			foreignColumns: [movies.id],
			name: "posts_movie_id_movies_id_fk"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "posts_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const reviews = pgTable("reviews", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	movieId: integer("movie_id").notNull(),
	content: text().notNull(),
	rating: integer().notNull(),
	likes: integer().default(0).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.movieId],
			foreignColumns: [movies.id],
			name: "reviews_movie_id_movies_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "reviews_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const users = pgTable("users", {
	id: text().primaryKey().notNull(),
	clerkId: text("clerk_id").notNull(),
	username: text().notNull(),
	displayName: text("display_name").notNull(),
	bio: text(),
	avatarUrl: text("avatar_url"),
	bannerUrl: text("banner_url"),
	isCreator: boolean("is_creator").default(false).notNull(),
	email: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("users_clerk_id_unique").on(table.clerkId),
	unique("users_username_unique").on(table.username),
]);

export const watchlistItems = pgTable("watchlist_items", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	movieId: integer("movie_id").notNull(),
	notes: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("watchlist_user_movie_idx").using("btree", table.userId.asc().nullsLast().op("int4_ops"), table.movieId.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.movieId],
			foreignColumns: [movies.id],
			name: "watchlist_items_movie_id_movies_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "watchlist_items_user_id_users_id_fk"
		}).onDelete("cascade"),
]);

export const follows = pgTable("follows", {
	followerId: text("follower_id").notNull(),
	followingId: text("following_id").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.followerId],
			foreignColumns: [users.id],
			name: "follows_follower_id_users_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.followingId],
			foreignColumns: [users.id],
			name: "follows_following_id_users_id_fk"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.followerId, table.followingId], name: "follows_follower_id_following_id_pk"}),
]);

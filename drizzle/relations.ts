import { relations } from "drizzle-orm/relations";
import { users, activityEvents, comments, movies, diaryEntries, likes, notifications, posts, reviews, watchlistItems, follows } from "./schema";

export const activityEventsRelations = relations(activityEvents, ({one}) => ({
	user: one(users, {
		fields: [activityEvents.userId],
		references: [users.id]
	}),
}));

export const usersRelations = relations(users, ({many}) => ({
	activityEvents: many(activityEvents),
	comments: many(comments),
	diaryEntries: many(diaryEntries),
	likes: many(likes),
	notifications_senderId: many(notifications, {
		relationName: "notifications_senderId_users_id"
	}),
	notifications_userId: many(notifications, {
		relationName: "notifications_userId_users_id"
	}),
	posts: many(posts),
	reviews: many(reviews),
	watchlistItems: many(watchlistItems),
	follows_followerId: many(follows, {
		relationName: "follows_followerId_users_id"
	}),
	follows_followingId: many(follows, {
		relationName: "follows_followingId_users_id"
	}),
}));

export const commentsRelations = relations(comments, ({one}) => ({
	user: one(users, {
		fields: [comments.userId],
		references: [users.id]
	}),
}));

export const diaryEntriesRelations = relations(diaryEntries, ({one}) => ({
	movie: one(movies, {
		fields: [diaryEntries.movieId],
		references: [movies.id]
	}),
	user: one(users, {
		fields: [diaryEntries.userId],
		references: [users.id]
	}),
}));

export const moviesRelations = relations(movies, ({many}) => ({
	diaryEntries: many(diaryEntries),
	posts: many(posts),
	reviews: many(reviews),
	watchlistItems: many(watchlistItems),
}));

export const likesRelations = relations(likes, ({one}) => ({
	user: one(users, {
		fields: [likes.userId],
		references: [users.id]
	}),
}));

export const notificationsRelations = relations(notifications, ({one}) => ({
	user_senderId: one(users, {
		fields: [notifications.senderId],
		references: [users.id],
		relationName: "notifications_senderId_users_id"
	}),
	user_userId: one(users, {
		fields: [notifications.userId],
		references: [users.id],
		relationName: "notifications_userId_users_id"
	}),
}));

export const postsRelations = relations(posts, ({one}) => ({
	movie: one(movies, {
		fields: [posts.movieId],
		references: [movies.id]
	}),
	user: one(users, {
		fields: [posts.userId],
		references: [users.id]
	}),
}));

export const reviewsRelations = relations(reviews, ({one}) => ({
	movie: one(movies, {
		fields: [reviews.movieId],
		references: [movies.id]
	}),
	user: one(users, {
		fields: [reviews.userId],
		references: [users.id]
	}),
}));

export const watchlistItemsRelations = relations(watchlistItems, ({one}) => ({
	movie: one(movies, {
		fields: [watchlistItems.movieId],
		references: [movies.id]
	}),
	user: one(users, {
		fields: [watchlistItems.userId],
		references: [users.id]
	}),
}));

export const followsRelations = relations(follows, ({one}) => ({
	user_followerId: one(users, {
		fields: [follows.followerId],
		references: [users.id],
		relationName: "follows_followerId_users_id"
	}),
	user_followingId: one(users, {
		fields: [follows.followingId],
		references: [users.id],
		relationName: "follows_followingId_users_id"
	}),
}));
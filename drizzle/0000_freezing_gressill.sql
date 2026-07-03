CREATE TABLE "moviemax"."activity_events" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"type" text NOT NULL,
	"target_type" text,
	"target_id" text,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."battle_matchups" (
	"id" text PRIMARY KEY NOT NULL,
	"battle_id" text NOT NULL,
	"movie_a_id" integer NOT NULL,
	"movie_b_id" integer NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"likes" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."battle_votes" (
	"id" text PRIMARY KEY NOT NULL,
	"matchup_id" text NOT NULL,
	"user_id" text NOT NULL,
	"chosen_movie_id" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."battles" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"expires_at" timestamp,
	"manually_closed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."collections" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"poster_path" text,
	"backdrop_path" text,
	"overview" text
);
--> statement-breakpoint
CREATE TABLE "moviemax"."comments" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"target_type" text NOT NULL,
	"target_id" text NOT NULL,
	"parent_id" text,
	"content" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."conversation_messages" (
	"id" text PRIMARY KEY NOT NULL,
	"conversation_id" text NOT NULL,
	"sender_id" text NOT NULL,
	"type" text NOT NULL,
	"movie_id" integer,
	"content" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."conversations" (
	"id" text PRIMARY KEY NOT NULL,
	"participant_1_id" text NOT NULL,
	"participant_2_id" text NOT NULL,
	"last_message_at" timestamp DEFAULT now() NOT NULL,
	"last_message_preview" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."diary_entries" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"movie_id" integer NOT NULL,
	"rating" integer,
	"review" text,
	"watched_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."entity_follows" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."favorite_movies" (
	"user_id" text NOT NULL,
	"movie_id" integer NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "favorite_movies_user_id_movie_id_pk" PRIMARY KEY("user_id","movie_id")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."favorite_people" (
	"user_id" text NOT NULL,
	"person_id" text NOT NULL,
	"person_name" text NOT NULL,
	"person_image" text,
	"role" text NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "favorite_people_user_id_person_id_pk" PRIMARY KEY("user_id","person_id")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."follows" (
	"follower_id" text NOT NULL,
	"following_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "follows_follower_id_following_id_pk" PRIMARY KEY("follower_id","following_id")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."genres" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."languages" (
	"code" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"english_name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."likes" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"target_type" text NOT NULL,
	"target_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."movie_cast" (
	"movie_id" integer NOT NULL,
	"person_id" integer NOT NULL,
	"character" text,
	"order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "movie_cast_movie_id_person_id_character_pk" PRIMARY KEY("movie_id","person_id","character")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."movie_collections" (
	"movie_id" integer NOT NULL,
	"collection_id" integer NOT NULL,
	CONSTRAINT "movie_collections_movie_id_collection_id_pk" PRIMARY KEY("movie_id","collection_id")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."movie_companies" (
	"movie_id" integer NOT NULL,
	"company_id" integer NOT NULL,
	CONSTRAINT "movie_companies_movie_id_company_id_pk" PRIMARY KEY("movie_id","company_id")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."movie_crew" (
	"movie_id" integer NOT NULL,
	"person_id" integer NOT NULL,
	"job" text NOT NULL,
	"department" text,
	CONSTRAINT "movie_crew_movie_id_person_id_job_pk" PRIMARY KEY("movie_id","person_id","job")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."movie_genres" (
	"movie_id" integer NOT NULL,
	"genre_id" integer NOT NULL,
	CONSTRAINT "movie_genres_movie_id_genre_id_pk" PRIMARY KEY("movie_id","genre_id")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."movie_languages" (
	"movie_id" integer NOT NULL,
	"language_code" text NOT NULL,
	CONSTRAINT "movie_languages_movie_id_language_code_pk" PRIMARY KEY("movie_id","language_code")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."movie_predictions" (
	"id" text PRIMARY KEY NOT NULL,
	"movie_id" integer NOT NULL,
	"opens_at" timestamp DEFAULT now() NOT NULL,
	"closes_at" timestamp NOT NULL,
	"results_at" timestamp,
	"actual_imdb" real,
	"actual_rt" integer,
	"actual_box_office" real,
	"status" text DEFAULT 'open' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."movie_quotes" (
	"id" text PRIMARY KEY NOT NULL,
	"movie_id" integer NOT NULL,
	"quote" text NOT NULL,
	"character" text,
	"actor" text,
	"source_api" text,
	"language" text DEFAULT 'en' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."movies" (
	"id" integer PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"overview" text,
	"poster_path" text,
	"backdrop_path" text,
	"release_date" text,
	"vote_average" real DEFAULT 0 NOT NULL,
	"runtime" integer,
	"genres" jsonb,
	"trailer_key" text,
	"trailer_name" text,
	"adult" boolean DEFAULT false NOT NULL,
	"certification" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"sender_id" text,
	"type" text NOT NULL,
	"title" text NOT NULL,
	"message" text,
	"link" text,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."party_messages" (
	"id" text PRIMARY KEY NOT NULL,
	"party_id" text NOT NULL,
	"user_id" text NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."people" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"profile_path" text,
	"biography" text,
	"known_for_department" text,
	"popularity" real DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."posts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"type" text NOT NULL,
	"video_url" text,
	"thumbnail_url" text,
	"title" text,
	"trailer_key" text,
	"trailer_name" text,
	"trailer_site" text DEFAULT 'YouTube' NOT NULL,
	"caption" text,
	"movie_id" integer,
	"likes" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."production_companies" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"logo_path" text,
	"origin_country" text,
	"is_studio" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."reviews" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"movie_id" integer NOT NULL,
	"content" text NOT NULL,
	"rating" integer NOT NULL,
	"likes" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."tmdb_cache" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."universe_collections" (
	"universe_id" text NOT NULL,
	"collection_id" integer NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "universe_collections_universe_id_collection_id_pk" PRIMARY KEY("universe_id","collection_id")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."universes" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"logo_url" text,
	"banner_url" text,
	"color" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "universes_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."user_movie_entries" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"movie_id" integer NOT NULL,
	"status" text DEFAULT 'plan_to_watch' NOT NULL,
	"rating" integer,
	"watched_at" timestamp,
	"review" text,
	"is_private" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."user_predictions" (
	"id" text PRIMARY KEY NOT NULL,
	"prediction_id" text NOT NULL,
	"user_id" text NOT NULL,
	"predicted_imdb" real,
	"predicted_rt" integer,
	"predicted_box_office" real,
	"total_score" real,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."user_preferences" (
	"user_id" text NOT NULL,
	"key" text NOT NULL,
	"value" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_preferences_user_id_key_pk" PRIMARY KEY("user_id","key")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."user_stats" (
	"user_id" text PRIMARY KEY NOT NULL,
	"total_xp" integer DEFAULT 0 NOT NULL,
	"current_level" integer DEFAULT 1 NOT NULL,
	"movies_watched" integer DEFAULT 0 NOT NULL,
	"reviews_count" integer DEFAULT 0 NOT NULL,
	"comments_count" integer DEFAULT 0 NOT NULL,
	"likes_received" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."users" (
	"id" text PRIMARY KEY NOT NULL,
	"clerk_id" text NOT NULL,
	"username" text NOT NULL,
	"display_name" text NOT NULL,
	"bio" text,
	"avatar_url" text,
	"banner_url" text,
	"is_creator" boolean DEFAULT false NOT NULL,
	"email" text NOT NULL,
	"onboarding_completed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_clerk_id_unique" UNIQUE("clerk_id"),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "moviemax"."watch_parties" (
	"id" text PRIMARY KEY NOT NULL,
	"host_user_id" text NOT NULL,
	"movie_tv_id" integer NOT NULL,
	"kind" text NOT NULL,
	"season" integer,
	"episode" integer,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."watch_party_participants" (
	"id" text PRIMARY KEY NOT NULL,
	"party_id" text NOT NULL,
	"user_id" text NOT NULL,
	"status" text DEFAULT 'invited' NOT NULL,
	"joined_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."watchlist_items" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"movie_id" integer NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "moviemax"."xp_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"action_type" text NOT NULL,
	"xp_earned" integer NOT NULL,
	"reference_type" text NOT NULL,
	"reference_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "moviemax"."activity_events" ADD CONSTRAINT "activity_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."battle_matchups" ADD CONSTRAINT "battle_matchups_battle_id_battles_id_fk" FOREIGN KEY ("battle_id") REFERENCES "moviemax"."battles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."battle_matchups" ADD CONSTRAINT "battle_matchups_movie_a_id_movies_id_fk" FOREIGN KEY ("movie_a_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."battle_matchups" ADD CONSTRAINT "battle_matchups_movie_b_id_movies_id_fk" FOREIGN KEY ("movie_b_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."battle_votes" ADD CONSTRAINT "battle_votes_matchup_id_battle_matchups_id_fk" FOREIGN KEY ("matchup_id") REFERENCES "moviemax"."battle_matchups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."battle_votes" ADD CONSTRAINT "battle_votes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."battles" ADD CONSTRAINT "battles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."comments" ADD CONSTRAINT "comments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."conversation_messages" ADD CONSTRAINT "conversation_messages_conversation_id_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "moviemax"."conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."conversation_messages" ADD CONSTRAINT "conversation_messages_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."conversation_messages" ADD CONSTRAINT "conversation_messages_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."conversations" ADD CONSTRAINT "conversations_participant_1_id_users_id_fk" FOREIGN KEY ("participant_1_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."conversations" ADD CONSTRAINT "conversations_participant_2_id_users_id_fk" FOREIGN KEY ("participant_2_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."diary_entries" ADD CONSTRAINT "diary_entries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."diary_entries" ADD CONSTRAINT "diary_entries_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."entity_follows" ADD CONSTRAINT "entity_follows_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."favorite_movies" ADD CONSTRAINT "favorite_movies_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."favorite_movies" ADD CONSTRAINT "favorite_movies_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."favorite_people" ADD CONSTRAINT "favorite_people_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."follows" ADD CONSTRAINT "follows_follower_id_users_id_fk" FOREIGN KEY ("follower_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."follows" ADD CONSTRAINT "follows_following_id_users_id_fk" FOREIGN KEY ("following_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."likes" ADD CONSTRAINT "likes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_cast" ADD CONSTRAINT "movie_cast_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_cast" ADD CONSTRAINT "movie_cast_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "moviemax"."people"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_collections" ADD CONSTRAINT "movie_collections_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_collections" ADD CONSTRAINT "movie_collections_collection_id_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "moviemax"."collections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_companies" ADD CONSTRAINT "movie_companies_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_companies" ADD CONSTRAINT "movie_companies_company_id_production_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "moviemax"."production_companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_crew" ADD CONSTRAINT "movie_crew_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_crew" ADD CONSTRAINT "movie_crew_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "moviemax"."people"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_genres" ADD CONSTRAINT "movie_genres_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_genres" ADD CONSTRAINT "movie_genres_genre_id_genres_id_fk" FOREIGN KEY ("genre_id") REFERENCES "moviemax"."genres"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_languages" ADD CONSTRAINT "movie_languages_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_languages" ADD CONSTRAINT "movie_languages_language_code_languages_code_fk" FOREIGN KEY ("language_code") REFERENCES "moviemax"."languages"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_predictions" ADD CONSTRAINT "movie_predictions_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."movie_quotes" ADD CONSTRAINT "movie_quotes_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."notifications" ADD CONSTRAINT "notifications_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "moviemax"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."party_messages" ADD CONSTRAINT "party_messages_party_id_watch_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "moviemax"."watch_parties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."party_messages" ADD CONSTRAINT "party_messages_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."posts" ADD CONSTRAINT "posts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."posts" ADD CONSTRAINT "posts_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."reviews" ADD CONSTRAINT "reviews_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."reviews" ADD CONSTRAINT "reviews_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."universe_collections" ADD CONSTRAINT "universe_collections_universe_id_universes_id_fk" FOREIGN KEY ("universe_id") REFERENCES "moviemax"."universes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."universe_collections" ADD CONSTRAINT "universe_collections_collection_id_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "moviemax"."collections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."user_movie_entries" ADD CONSTRAINT "user_movie_entries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."user_movie_entries" ADD CONSTRAINT "user_movie_entries_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."user_predictions" ADD CONSTRAINT "user_predictions_prediction_id_movie_predictions_id_fk" FOREIGN KEY ("prediction_id") REFERENCES "moviemax"."movie_predictions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."user_predictions" ADD CONSTRAINT "user_predictions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."user_preferences" ADD CONSTRAINT "user_preferences_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."user_stats" ADD CONSTRAINT "user_stats_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."watch_parties" ADD CONSTRAINT "watch_parties_host_user_id_users_id_fk" FOREIGN KEY ("host_user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."watch_party_participants" ADD CONSTRAINT "watch_party_participants_party_id_watch_parties_id_fk" FOREIGN KEY ("party_id") REFERENCES "moviemax"."watch_parties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."watch_party_participants" ADD CONSTRAINT "watch_party_participants_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."watchlist_items" ADD CONSTRAINT "watchlist_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."watchlist_items" ADD CONSTRAINT "watchlist_items_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "moviemax"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moviemax"."xp_logs" ADD CONSTRAINT "xp_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activity_events_user_id_created_at_idx" ON "moviemax"."activity_events" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "activity_events_created_at_idx" ON "moviemax"."activity_events" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "activity_events_metadata_idx" ON "moviemax"."activity_events" USING gin ("metadata");--> statement-breakpoint
CREATE INDEX "battle_matchups_battle_id_idx" ON "moviemax"."battle_matchups" USING btree ("battle_id");--> statement-breakpoint
CREATE UNIQUE INDEX "battle_votes_user_matchup_idx" ON "moviemax"."battle_votes" USING btree ("user_id","matchup_id");--> statement-breakpoint
CREATE INDEX "battle_votes_matchup_id_idx" ON "moviemax"."battle_votes" USING btree ("matchup_id");--> statement-breakpoint
CREATE INDEX "battles_user_id_idx" ON "moviemax"."battles" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "conversations_participant_pair_idx" ON "moviemax"."conversations" USING btree ("participant_1_id","participant_2_id");--> statement-breakpoint
CREATE UNIQUE INDEX "entity_follows_user_entity_idx" ON "moviemax"."entity_follows" USING btree ("user_id","entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "entity_follows_entity_idx" ON "moviemax"."entity_follows" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "likes_user_target_idx" ON "moviemax"."likes" USING btree ("user_id","target_type","target_id");--> statement-breakpoint
CREATE INDEX "movie_cast_person_idx" ON "moviemax"."movie_cast" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "movie_cast_movie_idx" ON "moviemax"."movie_cast" USING btree ("movie_id");--> statement-breakpoint
CREATE INDEX "movie_collections_collection_idx" ON "moviemax"."movie_collections" USING btree ("collection_id");--> statement-breakpoint
CREATE INDEX "movie_companies_company_idx" ON "moviemax"."movie_companies" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "movie_crew_person_idx" ON "moviemax"."movie_crew" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "movie_crew_movie_idx" ON "moviemax"."movie_crew" USING btree ("movie_id");--> statement-breakpoint
CREATE INDEX "movie_crew_director_idx" ON "moviemax"."movie_crew" USING btree ("person_id","job");--> statement-breakpoint
CREATE INDEX "movie_genres_genre_idx" ON "moviemax"."movie_genres" USING btree ("genre_id");--> statement-breakpoint
CREATE INDEX "movie_languages_language_idx" ON "moviemax"."movie_languages" USING btree ("language_code");--> statement-breakpoint
CREATE UNIQUE INDEX "movie_predictions_movie_idx" ON "moviemax"."movie_predictions" USING btree ("movie_id");--> statement-breakpoint
CREATE INDEX "movie_quotes_movie_id_idx" ON "moviemax"."movie_quotes" USING btree ("movie_id");--> statement-breakpoint
CREATE INDEX "movie_quotes_language_idx" ON "moviemax"."movie_quotes" USING btree ("language");--> statement-breakpoint
CREATE UNIQUE INDEX "user_movie_entries_user_movie_idx" ON "moviemax"."user_movie_entries" USING btree ("user_id","movie_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_predictions_user_prediction_idx" ON "moviemax"."user_predictions" USING btree ("prediction_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "watch_party_participant_idx" ON "moviemax"."watch_party_participants" USING btree ("party_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "watchlist_user_movie_idx" ON "moviemax"."watchlist_items" USING btree ("user_id","movie_id");--> statement-breakpoint
CREATE UNIQUE INDEX "xp_logs_user_action_ref_idx" ON "moviemax"."xp_logs" USING btree ("user_id","action_type","reference_id");--> statement-breakpoint
CREATE INDEX "xp_logs_user_id_idx" ON "moviemax"."xp_logs" USING btree ("user_id");
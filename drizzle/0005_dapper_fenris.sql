CREATE TABLE "movie_predictions" (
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
CREATE TABLE "user_predictions" (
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
ALTER TABLE "movie_predictions" ADD CONSTRAINT "movie_predictions_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_predictions" ADD CONSTRAINT "user_predictions_prediction_id_movie_predictions_id_fk" FOREIGN KEY ("prediction_id") REFERENCES "public"."movie_predictions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_predictions" ADD CONSTRAINT "user_predictions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "movie_predictions_movie_idx" ON "movie_predictions" USING btree ("movie_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_predictions_user_prediction_idx" ON "user_predictions" USING btree ("prediction_id","user_id");
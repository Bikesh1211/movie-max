CREATE TABLE "movie_quotes" (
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
ALTER TABLE "movie_quotes" ADD CONSTRAINT "movie_quotes_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "movie_quotes_movie_id_idx" ON "movie_quotes" USING btree ("movie_id");--> statement-breakpoint
CREATE INDEX "movie_quotes_language_idx" ON "movie_quotes" USING btree ("language");
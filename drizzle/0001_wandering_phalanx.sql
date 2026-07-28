CREATE TABLE "moviemax"."watch_progress" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"media_type" text NOT NULL,
	"media_id" integer NOT NULL,
	"title" text NOT NULL,
	"poster_path" text,
	"backdrop_path" text,
	"season" integer,
	"episode" integer,
	"episode_title" text,
	"still_path" text,
	"position_seconds" integer DEFAULT 0 NOT NULL,
	"duration_seconds" integer,
	"completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "moviemax"."watch_progress" ADD CONSTRAINT "watch_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "moviemax"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "watch_progress_user_media_idx" ON "moviemax"."watch_progress" USING btree ("user_id","media_type","media_id");--> statement-breakpoint
CREATE INDEX "watch_progress_recent_idx" ON "moviemax"."watch_progress" USING btree ("user_id","updated_at");
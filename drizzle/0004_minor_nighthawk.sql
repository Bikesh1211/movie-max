CREATE TABLE "collections" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"poster_path" text,
	"backdrop_path" text,
	"overview" text
);
--> statement-breakpoint
CREATE TABLE "entity_follows" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "genres" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "languages" (
	"code" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"english_name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "movie_cast" (
	"movie_id" integer NOT NULL,
	"person_id" integer NOT NULL,
	"character" text,
	"order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "movie_cast_movie_id_person_id_character_pk" PRIMARY KEY("movie_id","person_id","character")
);
--> statement-breakpoint
CREATE TABLE "movie_collections" (
	"movie_id" integer NOT NULL,
	"collection_id" integer NOT NULL,
	CONSTRAINT "movie_collections_movie_id_collection_id_pk" PRIMARY KEY("movie_id","collection_id")
);
--> statement-breakpoint
CREATE TABLE "movie_companies" (
	"movie_id" integer NOT NULL,
	"company_id" integer NOT NULL,
	CONSTRAINT "movie_companies_movie_id_company_id_pk" PRIMARY KEY("movie_id","company_id")
);
--> statement-breakpoint
CREATE TABLE "movie_crew" (
	"movie_id" integer NOT NULL,
	"person_id" integer NOT NULL,
	"job" text NOT NULL,
	"department" text,
	CONSTRAINT "movie_crew_movie_id_person_id_job_pk" PRIMARY KEY("movie_id","person_id","job")
);
--> statement-breakpoint
CREATE TABLE "movie_genres" (
	"movie_id" integer NOT NULL,
	"genre_id" integer NOT NULL,
	CONSTRAINT "movie_genres_movie_id_genre_id_pk" PRIMARY KEY("movie_id","genre_id")
);
--> statement-breakpoint
CREATE TABLE "movie_languages" (
	"movie_id" integer NOT NULL,
	"language_code" text NOT NULL,
	CONSTRAINT "movie_languages_movie_id_language_code_pk" PRIMARY KEY("movie_id","language_code")
);
--> statement-breakpoint
CREATE TABLE "people" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"profile_path" text,
	"biography" text,
	"known_for_department" text,
	"popularity" real DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "production_companies" (
	"id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"logo_path" text,
	"origin_country" text,
	"is_studio" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "universe_collections" (
	"universe_id" text NOT NULL,
	"collection_id" integer NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "universe_collections_universe_id_collection_id_pk" PRIMARY KEY("universe_id","collection_id")
);
--> statement-breakpoint
CREATE TABLE "universes" (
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
ALTER TABLE "movies" ADD COLUMN "adult" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "movies" ADD COLUMN "certification" text;--> statement-breakpoint
ALTER TABLE "entity_follows" ADD CONSTRAINT "entity_follows_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_cast" ADD CONSTRAINT "movie_cast_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_cast" ADD CONSTRAINT "movie_cast_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_collections" ADD CONSTRAINT "movie_collections_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_collections" ADD CONSTRAINT "movie_collections_collection_id_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "public"."collections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_companies" ADD CONSTRAINT "movie_companies_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_companies" ADD CONSTRAINT "movie_companies_company_id_production_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."production_companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_crew" ADD CONSTRAINT "movie_crew_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_crew" ADD CONSTRAINT "movie_crew_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_genres" ADD CONSTRAINT "movie_genres_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_genres" ADD CONSTRAINT "movie_genres_genre_id_genres_id_fk" FOREIGN KEY ("genre_id") REFERENCES "public"."genres"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_languages" ADD CONSTRAINT "movie_languages_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_languages" ADD CONSTRAINT "movie_languages_language_code_languages_code_fk" FOREIGN KEY ("language_code") REFERENCES "public"."languages"("code") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "universe_collections" ADD CONSTRAINT "universe_collections_universe_id_universes_id_fk" FOREIGN KEY ("universe_id") REFERENCES "public"."universes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "universe_collections" ADD CONSTRAINT "universe_collections_collection_id_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "public"."collections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "entity_follows_user_entity_idx" ON "entity_follows" USING btree ("user_id","entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "entity_follows_entity_idx" ON "entity_follows" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "movie_cast_person_idx" ON "movie_cast" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "movie_cast_movie_idx" ON "movie_cast" USING btree ("movie_id");--> statement-breakpoint
CREATE INDEX "movie_collections_collection_idx" ON "movie_collections" USING btree ("collection_id");--> statement-breakpoint
CREATE INDEX "movie_companies_company_idx" ON "movie_companies" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "movie_crew_person_idx" ON "movie_crew" USING btree ("person_id");--> statement-breakpoint
CREATE INDEX "movie_crew_movie_idx" ON "movie_crew" USING btree ("movie_id");--> statement-breakpoint
CREATE INDEX "movie_crew_director_idx" ON "movie_crew" USING btree ("person_id","job");--> statement-breakpoint
CREATE INDEX "movie_genres_genre_idx" ON "movie_genres" USING btree ("genre_id");--> statement-breakpoint
CREATE INDEX "movie_languages_language_idx" ON "movie_languages" USING btree ("language_code");
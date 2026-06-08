import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  favoriteMovies,
  movies,
} from "@/lib/db/schema";
import {
  successResponse,
  createdResponse,
  unauthorized,
  badRequest,
  notFound,
} from "@/lib/api/response";
import { requireAuth } from "@/lib/auth/clerk";
import { eq, and, desc } from "drizzle-orm";

export async function GET() {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const favs = await db
    .select({
      movie: {
        id: movies.id,
        title: movies.title,
        posterPath: movies.posterPath,
        releaseDate: movies.releaseDate,
        voteAverage: movies.voteAverage,
      },
      order: favoriteMovies.order,
      createdAt: favoriteMovies.createdAt,
    })
    .from(favoriteMovies)
    .innerJoin(movies, eq(favoriteMovies.movieId, movies.id))
    .where(eq(favoriteMovies.userId, userId))
    .orderBy(desc(favoriteMovies.order));

  return successResponse(favs);
}

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { movieId, order } = body as {
    movieId?: number;
    order?: number;
  };

  if (!movieId) return badRequest("movieId is required");

  const existing = await db
    .select()
    .from(favoriteMovies)
    .where(
      and(
        eq(favoriteMovies.userId, userId),
        eq(favoriteMovies.movieId, Number(movieId)),
      ),
    )
    .limit(1)
    .then((r) => r[0] || null);

  if (existing) return successResponse(existing);

  const maxOrder = await db
    .select({ max: favoriteMovies.order })
    .from(favoriteMovies)
    .where(eq(favoriteMovies.userId, userId))
    .orderBy(desc(favoriteMovies.order))
    .limit(1)
    .then((r) => (r[0]?.max ?? -1) + 1);

  const [fav] = await db
    .insert(favoriteMovies)
    .values({
      userId,
      movieId: Number(movieId),
      order: order ?? maxOrder,
    })
    .returning();

  return createdResponse(fav);
}

export async function DELETE(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const movieId = searchParams.get("movieId");

  if (!movieId) return badRequest("movieId query param is required");

  const existing = await db
    .select()
    .from(favoriteMovies)
    .where(
      and(
        eq(favoriteMovies.userId, userId),
        eq(favoriteMovies.movieId, Number(movieId)),
      ),
    )
    .limit(1)
    .then((r) => r[0] || null);

  if (!existing) return notFound("Movie not in favorites");

  await db
    .delete(favoriteMovies)
    .where(
      and(
        eq(favoriteMovies.userId, userId),
        eq(favoriteMovies.movieId, Number(movieId)),
      ),
    );

  return successResponse({ deleted: true });
}

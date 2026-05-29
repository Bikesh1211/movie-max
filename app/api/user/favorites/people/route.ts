import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { favoritePeople } from "@/lib/db/schema";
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
    .select()
    .from(favoritePeople)
    .where(eq(favoritePeople.userId, userId))
    .orderBy(desc(favoritePeople.order));

  return successResponse(favs);
}

export async function POST(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const body = await request.json();
  const { personId, personName, personImage, role, order } = body as {
    personId?: string;
    personName?: string;
    personImage?: string;
    role?: "actor" | "director";
    order?: number;
  };

  if (!personId || !personName || !role) {
    return badRequest("personId, personName, and role are required");
  }
  if (!["actor", "director"].includes(role)) {
    return badRequest("role must be 'actor' or 'director'");
  }

  const existing = await db
    .select()
    .from(favoritePeople)
    .where(
      and(
        eq(favoritePeople.userId, userId),
        eq(favoritePeople.personId, personId),
      ),
    )
    .limit(1)
    .then((r) => r[0] || null);

  if (existing) return successResponse(existing);

  const maxOrder = await db
    .select({ max: favoritePeople.order })
    .from(favoritePeople)
    .where(eq(favoritePeople.userId, userId))
    .orderBy(desc(favoritePeople.order))
    .limit(1)
    .then((r) => (r[0]?.max ?? -1) + 1);

  const [fav] = await db
    .insert(favoritePeople)
    .values({
      userId,
      personId,
      personName,
      personImage: personImage || null,
      role,
      order: order ?? maxOrder,
    })
    .returning();

  return createdResponse(fav);
}

export async function DELETE(request: NextRequest) {
  const userId = await requireAuth();
  if (!userId) return unauthorized();

  const { searchParams } = new URL(request.url);
  const personId = searchParams.get("personId");

  if (!personId) return badRequest("personId query param is required");

  const existing = await db
    .select()
    .from(favoritePeople)
    .where(
      and(
        eq(favoritePeople.userId, userId),
        eq(favoritePeople.personId, personId),
      ),
    )
    .limit(1)
    .then((r) => r[0] || null);

  if (!existing) return notFound("Person not in favorites");

  await db
    .delete(favoritePeople)
    .where(
      and(
        eq(favoritePeople.userId, userId),
        eq(favoritePeople.personId, personId),
      ),
    );

  return successResponse({ deleted: true });
}

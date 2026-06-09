import "server-only";
import { NextResponse } from "next/server";

export function successResponse<T>(data: T, extras?: Record<string, unknown>, cacheSeconds = 0) {
  const headers: Record<string, string> = {};
  if (cacheSeconds > 0) {
    headers["Cache-Control"] = `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds * 2}`;
  }
  return NextResponse.json({ data, ...extras }, { status: 200, headers });
}

export function createdResponse<T>(data: T, extras?: Record<string, unknown>) {
  return NextResponse.json({ data, ...extras }, { status: 201 });
}

export function errorResponse(
  message: string,
  status: number = 500,
  details?: unknown,
) {
  return NextResponse.json(
    { error: message, ...(details ? { details } : {}) },
    { status },
  );
}

export function badRequest(message: string, details?: unknown) {
  return errorResponse(message, 400, details);
}

export function unauthorized() {
  return errorResponse("Unauthorized", 401);
}

export function notFound(message = "Not found") {
  return errorResponse(message, 404);
}

export function conflict(message: string) {
  return errorResponse(message, 409);
}

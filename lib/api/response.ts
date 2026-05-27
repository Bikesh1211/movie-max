import { NextResponse } from "next/server";

export function successResponse<T>(data: T, extras?: Record<string, unknown>) {
  return NextResponse.json({ data, ...extras }, { status: 200 });
}

export function createdResponse<T>(data: T) {
  return NextResponse.json({ data }, { status: 201 });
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

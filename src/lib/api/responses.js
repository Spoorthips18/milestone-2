import { NextResponse } from "next/server";

const headers = { "Cache-Control": "private, no-store" };

export function successResponse(data, status = 200) {
  return NextResponse.json(
    { data },
    { status, headers }
  );
}

export function errorResponse(message, status = 400) {
  return NextResponse.json(
    { error: message },
    { status, headers }
  );
}

export function databaseError(error) {
  console.error("Database error code:", error.code);

  switch (error.code) {
    case "23503":
      return errorResponse(
        "This operation conflicts with related records.",
        409
      );

    case "23505":
      return errorResponse(
        "A duplicate record already exists.",
        409
      );

    case "23514":
    case "23502":
    case "22003":
    case "22007":
    case "22008":
    case "22P02":
      return errorResponse(
        "The supplied data is invalid.",
        400
      );

    case "42501":
      return errorResponse(
        "You do not have permission to perform this operation.",
        403
      );

    default:
      return errorResponse(
        "A database error occurred.",
        500
      );
  }
}

export async function readJson(request) {
  try {
    const body = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return {
        error: "Request body must be a JSON object.",
      };
    }

    return { body };
  } catch {
    return {
      error: "Invalid JSON request body.",
    };
  }
}

import { requireAuth } from "@/lib/api/auth";

import {
  successResponse,
  errorResponse,
  databaseError,
  readJson,
} from "@/lib/api/responses";

import {
  validateProject,
} from "@/lib/api/validators";

// GET /api/projects
export async function GET() {
  try {
    const auth = await requireAuth();

    if (auth.response) {
      return auth.response;
    }

    const { supabase, user } = auth;

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      return databaseError(error);
    }

    return successResponse(data);
  } catch (error) {
    console.error("GET projects:", error);

    return errorResponse(
      "Unable to retrieve projects.",
      500
    );
  }
}

// POST /api/projects
export async function POST(request) {
  try {
    const auth = await requireAuth();

    if (auth.response) {
      return auth.response;
    }

    const { supabase, user } = auth;

    const parsed = await readJson(request);

    if (parsed.error) {
      return errorResponse(parsed.error);
    }

    const validation = validateProject(
      parsed.body
    );

    if (validation.error) {
      return errorResponse(
        validation.error
      );
    }

    const { data, error } = await supabase
      .from("projects")
      .insert({
        ...validation.data,
        owner_id: user.id,
      })
      .select()
      .single();

    if (error) {
      return databaseError(error);
    }

    return successResponse(data, 201);
  } catch (error) {
    console.error("POST projects:", error);

    return errorResponse(
      "Unable to create project.",
      500
    );
  }
}
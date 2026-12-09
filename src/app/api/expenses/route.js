import { requireAuth } from "@/lib/api/auth";

import {
  successResponse,
  errorResponse,
  databaseError,
  readJson,
} from "@/lib/api/responses";

import {
  isValidUUID,
  validateExpense,
} from "@/lib/api/validators";

// GET /api/expenses
export async function GET(request) {
  try {
    const auth = await requireAuth();

    if (auth.response) {
      return auth.response;
    }

    const { supabase, user } = auth;

    const url = new URL(request.url);

    const projectId =
      url.searchParams.get("project_id");

    if (
      projectId !== null &&
      !isValidUUID(projectId)
    ) {
      return errorResponse(
        "Invalid project ID."
      );
    }

    let query = supabase
      .from("expenses")
      .select(`
        *,
        projects!inner (
          id,
          name,
          owner_id
        )
      `)
      .eq("projects.owner_id", user.id)
      .order("expense_date", {
        ascending: false,
      })
      .order("created_at", {
        ascending: false,
      });

    if (projectId !== null) {
      query = query.eq(
        "project_id",
        projectId
      );
    }

    const { data, error } = await query;

    if (error) {
      return databaseError(error);
    }

    return successResponse(data);
  } catch (error) {
    console.error("GET expenses:", error);

    return errorResponse(
      "Unable to retrieve expenses.",
      500
    );
  }
}

// POST /api/expenses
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

    const validation = validateExpense(
      parsed.body
    );

    if (validation.error) {
      return errorResponse(
        validation.error
      );
    }

    // Verify project ownership
    const {
      data: project,
      error: projectError,
    } = await supabase
      .from("projects")
      .select("id")
      .eq(
        "id",
        validation.data.project_id
      )
      .eq("owner_id", user.id)
      .maybeSingle();

    if (projectError) {
      return databaseError(projectError);
    }

    if (!project) {
      return errorResponse(
        "Project not found.",
        404
      );
    }

    // Create expense
    const { data, error } = await supabase
      .from("expenses")
      .insert(validation.data)
      .select()
      .single();

    if (error) {
      return databaseError(error);
    }

    return successResponse(data, 201);
  } catch (error) {
    console.error("POST expenses:", error);

    return errorResponse(
      "Unable to create expense.",
      500
    );
  }
}

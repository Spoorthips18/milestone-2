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

// GET /api/expenses/[id]
export async function GET(request, { params }) {
  try {
    const auth = await requireAuth();

    if (auth.response) {
      return auth.response;
    }

    const { supabase, user } = auth;
    const { id } = await params;

    if (!isValidUUID(id)) {
      return errorResponse(
        "Invalid expense ID."
      );
    }

    const { data, error } = await supabase
      .from("expenses")
      .select(`
        *,
        projects!inner (
          id,
          name,
          owner_id
        )
      `)
      .eq("id", id)
      .eq("projects.owner_id", user.id)
      .maybeSingle();

    if (error) {
      return databaseError(error);
    }

    if (!data) {
      return errorResponse(
        "Expense not found.",
        404
      );
    }

    return successResponse(data);
  } catch (error) {
    console.error("GET expense:", error);

    return errorResponse(
      "Unable to retrieve expense.",
      500
    );
  }
}

// PATCH /api/expenses/[id]
export async function PATCH(request, { params }) {
  try {
    const auth = await requireAuth();

    if (auth.response) {
      return auth.response;
    }

    const { supabase, user } = auth;
    const { id } = await params;

    if (!isValidUUID(id)) {
      return errorResponse(
        "Invalid expense ID."
      );
    }

    const parsed = await readJson(request);

    if (parsed.error) {
      return errorResponse(parsed.error);
    }

    const validation = validateExpense(
      parsed.body,
      true
    );

    if (validation.error) {
      return errorResponse(
        validation.error
      );
    }

    // Verify existing expense ownership
    const {
      data: existing,
      error: existingError,
    } = await supabase
      .from("expenses")
      .select(`
        id,
        project_id,
        projects!inner (
          owner_id
        )
      `)
      .eq("id", id)
      .eq("projects.owner_id", user.id)
      .maybeSingle();

    if (existingError) {
      return databaseError(existingError);
    }

    if (!existing) {
      return errorResponse(
        "Expense not found.",
        404
      );
    }

    // Verify destination project if changed
    if (validation.data.project_id) {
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
    }

    // Update expense
    const { data, error } = await supabase
      .from("expenses")
      .update(validation.data)
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) {
      return databaseError(error);
    }

    if (!data) {
      return errorResponse(
        "Expense not found.",
        404
      );
    }

    return successResponse(data);
  } catch (error) {
    console.error("PATCH expense:", error);

    return errorResponse(
      "Unable to update expense.",
      500
    );
  }
}

// DELETE /api/expenses/[id]
export async function DELETE(request, { params }) {
  try {
    const auth = await requireAuth();

    if (auth.response) {
      return auth.response;
    }

    const { supabase, user } = auth;
    const { id } = await params;

    if (!isValidUUID(id)) {
      return errorResponse(
        "Invalid expense ID."
      );
    }

    // Verify expense ownership
    const {
      data: existing,
      error: existingError,
    } = await supabase
      .from("expenses")
      .select(`
        id,
        projects!inner (
          owner_id
        )
      `)
      .eq("id", id)
      .eq("projects.owner_id", user.id)
      .maybeSingle();

    if (existingError) {
      return databaseError(existingError);
    }

    if (!existing) {
      return errorResponse(
        "Expense not found.",
        404
      );
    }

    // Delete expense
    const { data, error } = await supabase
      .from("expenses")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      return databaseError(error);
    }

    if (!data) {
      return errorResponse(
        "Expense not found.",
        404
      );
    }

    return successResponse({
      id: data.id,
      message: "Expense deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE expense:", error);

    return errorResponse(
      "Unable to delete expense.",
      500
    );
  }
}
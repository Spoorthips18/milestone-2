import { requireAuth } from "@/lib/api/auth";

import {
  successResponse,
  errorResponse,
  databaseError,
  readJson,
} from "@/lib/api/responses";

import {
  isValidUUID,
  validateProject,
} from "@/lib/api/validators";

// GET /api/projects/[id]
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
        "Invalid project ID."
      );
    }

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .eq("owner_id", user.id)
      .maybeSingle();

    if (error) {
      return databaseError(error);
    }

    if (!data) {
      return errorResponse(
        "Project not found.",
        404
      );
    }

    return successResponse(data);
  } catch (error) {
    console.error("GET project:", error);

    return errorResponse(
      "Unable to retrieve project.",
      500
    );
  }
}

// PATCH /api/projects/[id]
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
        "Invalid project ID."
      );
    }

    const parsed = await readJson(request);

    if (parsed.error) {
      return errorResponse(parsed.error);
    }

    const validation = validateProject(
      parsed.body,
      true
    );

    if (validation.error) {
      return errorResponse(
        validation.error
      );
    }

    // Retrieve existing project
    const {
      data: existing,
      error: existingError,
    } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .eq("owner_id", user.id)
      .maybeSingle();

    if (existingError) {
      return databaseError(existingError);
    }

    if (!existing) {
      return errorResponse(
        "Project not found.",
        404
      );
    }

    // Validate final dates
    const startDate =
      validation.data.start_date ??
      existing.start_date;

    const deadline =
      validation.data.deadline ??
      existing.deadline;

    if (deadline < startDate) {
      return errorResponse(
        "Deadline cannot be before the start date."
      );
    }

    // Update project
    const { data, error } = await supabase
      .from("projects")
      .update(validation.data)
      .eq("id", id)
      .eq("owner_id", user.id)
      .select()
      .maybeSingle();

    if (error) {
      return databaseError(error);
    }

    if (!data) {
      return errorResponse(
        "Project not found.",
        404
      );
    }

    return successResponse(data);
  } catch (error) {
    console.error("PATCH project:", error);

    return errorResponse(
      "Unable to update project.",
      500
    );
  }
}

// DELETE /api/projects/[id]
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
        "Invalid project ID."
      );
    }

    const { data, error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id)
      .eq("owner_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      if (error.code === "23503") {
        return errorResponse(
          "Cannot delete this project because it has related records. Remove those records first.",
          409
        );
      }

      return databaseError(error);
    }

    if (!data) {
      return errorResponse(
        "Project not found.",
        404
      );
    }

    return successResponse({
      id: data.id,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE project:", error);

    return errorResponse(
      "Unable to delete project.",
      500
    );
  }
}
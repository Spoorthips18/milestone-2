import { createClient } from "@/lib/supabase/server";
import { errorResponse } from "./responses";

export async function requireAuth() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error && (error.status === 0 || error.status >= 500)) {
    return {
      response: errorResponse("Unable to verify your session. Please try again.", 500),
    };
  }

  if (error || !user) {
    return {
      response: errorResponse(
        "Authentication required. Please log in.",
        401
      ),
    };
  }

  return {
    supabase,
    user,
  };
}

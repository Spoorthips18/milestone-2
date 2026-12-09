export async function apiRequest(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`/api/${path}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    signal?.throwIfAborted();
    throw new Error("Could not connect to BuildTrack AI. Please try again.", { cause: error });
  }

  let result;
  try {
    result = await response.json();
  } catch {
    signal?.throwIfAborted();
  }

  if (!response.ok) {
    const message = typeof result?.error === "string" && result.error.trim()
      ? result.error
      : `BuildTrack AI could not complete the request (HTTP ${response.status}).`;
    throw Object.assign(new Error(message), { status: response.status });
  }

  if (!result || !Object.hasOwn(result, "data")) {
    throw new Error("BuildTrack AI returned an unexpected response.");
  }

  return result.data;
}

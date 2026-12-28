const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Read a cookie value by name (used for the CSRF token).
function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

// Send requests to the Spring Boot backend.
export async function apiRequest(path, options = {}) {
  // Check if the API base URL is configured.
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }

  // Set the default headers for the request.
  const headers = new Headers(options.headers ?? {});
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  // Only send a JSON Content-Type when there is a body (not on GET requests).
  if (options.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Send the CSRF token back to Spring Security.
  const csrfToken = getCookie("XSRF-TOKEN");
  if (csrfToken) {
    headers.set("X-XSRF-TOKEN", csrfToken);
  }

  // Send the request to the backend.
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: "include",
      headers,
    });
  } catch (cause) {
    // Server down, no internet, CORS failure, etc.
    throw new Error("Can't reach the server. Check your connection.", {
      cause,
    });
  }

  // Handle the response from the backend.
  const responseText = await response.text();
  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }

  // Handle errors based on the response status and data.
  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null
        ? data.message || data.error
        : data;


    const error = new Error(
      message || `Request failed with status ${response.status}`,
    );
    error.status = response.status;
    error.data = data;

    const responseFieldErrors =
      typeof data === "object" && data !== null
        ? (data.fieldErrors ?? data.errors)
        : null;
    if (
      typeof responseFieldErrors === "object" &&
      responseFieldErrors !== null &&
      !Array.isArray(responseFieldErrors)
    ) {
      error.fieldErrors = Object.fromEntries(
        Object.entries(responseFieldErrors).filter(
          ([, fieldMessage]) => typeof fieldMessage === "string",
        ),
      );
    }

    throw error;
  }

  return data;
}
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Send requests to the Spring Boot backend.
export async function apiRequest(path, options = {}) {
  // Check if the API base URL is configured.
  if (!API_BASE_URL) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }
  // Set the default headers for the request.
  const headers = new Headers(options.headers ?? {});
  // Check if the request body is a FormData instance and then set the Content-Type header accordingly.
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  // Send the request to the backend.
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });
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
    throw error;
  }

  return data;
}
// Mock data for testing purposes but after the backend is ready, this will be removed and replaced with actual API calls.
export const mockIssues = [
  {
    id: 1,
    areaType: "CLASSROOM",
    issueType: "ELECTRICAL",
    severity: "HIGH",
    buildingId: 1,
    buildingName: "Freshman Building",
    room: "C101",
    title: "Light Fixture Not Working",
    description: "The light fixture in the classroom is not working.",
    photoUrl: null,
    status: "IN_PROGRESS",
    reportCount: 2,
    hasReported: false,
    validated: false,
    escalated: false,
    slaDueAt: null,
    statusNote: null,
    createdAt: "2026-12-13T08:00:00Z",
    updatedAt: "2026-12-13T08:00:00Z",
  },
  {
    id: 2,
    areaType: "LIBRARY",
    issueType: "NETWORK",
    severity: "MEDIUM",
    buildingId: 2,
    buildingName: "Library",
    room: "A101",
    title: "Wi-Fi Connectivity Issue",
    description:
      "The Wi-Fi connection in the library is unstable and keeps dropping.",
    type: "NETWORK",
    status: "IN_PROGRESS",
    reportCount: 2,
    reports: 2,
    hasReported: false,
    validated: false,
    escalated: false,
    slaDueAt: null,
    statusNote: null,
    createdAt: "2026-12-13T08:00:00Z",
    updatedAt: "2026-12-13T08:00:00Z",
  },
  {
    id: 3,
    areaType: "OTHER",
    issueType: "PLUMBING",
    severity: "LOW",
    buildingId: 3,
    buildingName: "Main Building",
    room: "B365",
    title: "Toilet Overflowing", // not in the contract yet (still undecided)
    description: "The toilet in the main building is overflowing.",
    photoUrl: null,
    status: "RESOLVED",
    reportCount: 2,
    hasReported: false,
    validated: true,
    escalated: false,
    slaDueAt: "2026-12-14T10:00:00Z",
    statusNote: "Pipe cleared and checked.",
    createdAt: "2026-12-13T08:00:00Z",
    updatedAt: "2026-12-14T09:00:00Z",
  },
];

export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

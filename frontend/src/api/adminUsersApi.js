import { apiRequest } from "./client";

// Get all registered student/reporter accounts (optionally filtered by active state)
export async function getAdminUsers(isActive) {
  const qs =
    typeof isActive === "boolean" ? `?isActive=${isActive}` : "";
  return apiRequest(`/admin/users${qs}`);
}

export async function banUser(userId) {
  return apiRequest(`/admin/users/${userId}/ban`, {
    method: "PATCH",
  });
}

export async function unbanUser(userId) {
  return apiRequest(`/admin/users/${userId}/unban`, {
    method: "PATCH",
  });
}

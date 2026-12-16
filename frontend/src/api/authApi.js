import { apiRequest } from "./client";

// Backend user -> the shape our UI uses
function toUser(dto) {
  return {
    id: dto.id,
    firstName: dto.firstName,
    lastName: dto.lastName,
    fullName: `${dto.firstName} ${dto.lastName ?? ""}`.trim(),
    userName: dto.username,
    role: "STUDENT", // TODO: use dto.role when Kena adds it
  };
}

export async function registerUser({
  firstName,
  lastName,
  userName,
  password,
}) {
  const dto = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ username: userName, password, firstName, lastName }),
  });
  return { user: toUser(dto) };
}

export async function loginUser({ userName, password }) {
  try {
    const dto = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: userName, password }),
    });
    return { user: toUser(dto) };
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      throw new Error("Invalid username or password.", { cause: error });
    }
    throw error;
  }
}

export async function getCurrentUser() {
  try {
    return toUser(await apiRequest("/auth/me"));
  } catch (error) {
    if (error.status === 401 || error.status === 403) return null;
    throw error;
  }
}

export async function logoutUser() {
  await apiRequest("/auth/logout", { method: "POST" });
}

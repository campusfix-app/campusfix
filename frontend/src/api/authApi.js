import { apiRequest } from "./client";

// Backend user -> the shape our UI uses
function toUser(dto) {
  if (!dto) return null;
  return {
    id: dto.id,
    firstName: dto.firstName ?? "",
    lastName: dto.lastName ?? "",
    userName: dto.username,
    role: dto.role ?? "STUDENT", // falls back until Kena adds role
  };
}

export async function registerUser({
  firstName,
  lastName,
  userName,
  password,
}) {
  try {
    const dto = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        username: userName,
        password,
        firstName,
        lastName,
      }),
    });
    return { user: toUser(dto) };
  } catch (error) {
    if (error.status === 409) {
      throw new Error("Username already taken.", { cause: error });
    }
    throw error;
  }
}

export async function loginUser({ userName, password }) {
  try {
    const dto = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: userName, password }),
    });
    return { user: toUser(dto) };
  } catch (error) {
    if (error.status === 401) {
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
// I want to redirect it to the login page if the user hits the logout button while they are Logged in.
export async function logoutUser() {
  try {
    await apiRequest("/auth/logout", { method: "POST" });
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

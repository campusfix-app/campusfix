import { apiRequest } from "./client";

// Backend user -> the shape our UI uses
function toUser(dto, fallbackRole = "STUDENT") {
  if (!dto) return null;
  return {
    id: dto.id,
    firstName: dto.firstName ?? "",
    lastName: dto.lastName ?? "",
    userName: dto.username ?? dto.email,
    role: dto.role ?? fallbackRole,
    mustChangePassword: Boolean(dto.mustChangePassword),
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
        lastName: lastName || null,
      }),
    });
    return { user: toUser(dto, "STUDENT") };
  } catch (error) {
    if (error.status === 409) {
      const takenError = new Error("Username already taken.", { cause: error });
      takenError.status = error.status;
      takenError.data = error.data;
      takenError.fieldErrors = {
        username: "That username is already taken",
      };
      throw takenError;
    }
    throw error;
  }
}

export async function loginUser({ userName, password }) {
  // Staff accounts log in with email; students log in with username
  if (userName.includes("@")) {
    try {
      const staffDto = await apiRequest("/staff/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: userName, password }),
      });
      return { user: toUser(staffDto, "ADMIN") };
    } catch (staffError) {
      const staffMsg = (staffError.message || "").toLowerCase();
      if (staffMsg.includes("disabled") || staffMsg.includes("banned")) {
        throw new Error("Something went wrong.", { cause: staffError });
      }
      if (staffError.status === 401 || staffError.status === 403) {
        throw new Error("Invalid username or password.", {
          cause: staffError,
        });
      }
      throw staffError;
    }
  }

  try {
    const dto = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: userName, password }),
    });
    return { user: toUser(dto, "STUDENT") };
  } catch (error) {
    const msg = (error.message || "").toLowerCase();
    if (msg.includes("disabled") || msg.includes("banned")) {
      throw new Error("Something went wrong.", { cause: error });
    }
    if (error.status === 400 || error.status === 401 || error.status === 403) {
      try {
        const staffDto = await apiRequest("/staff/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: userName, password }),
        });
        return { user: toUser(staffDto, "ADMIN") };
      } catch (staffError) {
        const staffMsg = (staffError.message || "").toLowerCase();
        if (staffMsg.includes("disabled") || staffMsg.includes("banned")) {
          throw new Error("Something went wrong.", { cause: staffError });
        }
        if (staffError.status === 401 || staffError.status === 403) {
          throw new Error("Invalid username or password.", {
            cause: staffError,
          });
        }
        throw staffError;
      }
    }
    throw error;
  }
}

export async function getCurrentUser() {
  try {
    return toUser(await apiRequest("/auth/me"), "STUDENT");
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      try {
        return toUser(await apiRequest("/staff/auth/me"), "ADMIN");
      } catch (staffError) {
        if (staffError.status === 401 || staffError.status === 403) return null;
        throw staffError;
      }
    }
    throw error;
  }
}

export async function logoutUser() {
  await Promise.allSettled([
    apiRequest("/auth/logout", { method: "POST" }),
    apiRequest("/staff/auth/logout", { method: "POST" }),
  ]);
}

export async function changeUsername({ newUsername }) {
  const dto = await apiRequest("/auth/change-username", {
    method: "PATCH",
    body: JSON.stringify({ newUsername }),
  });
  return { user: toUser(dto, "STUDENT") };
}

export async function changePassword({ currentPassword, newPassword, role }) {
  const isStaff = role === "ADMIN" || role === "STAFF";
  const path = isStaff ? "/staff/auth/change-password" : "/auth/change-password";
  return apiRequest(path, {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function resetStudentPassword({ username }) {
  return apiRequest("/admin/user/reset-password", {
    method: "POST",
    body: JSON.stringify({ username }),
  });
}

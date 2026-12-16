/* Mocked login until authentication is connected to the backend. */
export function loginUser({ userName, password }) {
  if (!userName?.trim() || !password) {
    return Promise.reject(new Error("Username and password are required."));
  }

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        token: "mock-jwt",
        user: {
          id: 1,
          fullName: "Jordan Lee",
          email,
          role: "STUDENT",
        },
      });
    }, 400);
  });
}

export function registerUser({ firstName, lastName, userName, password }) {
  if (!firstName?.trim() || !userName?.trim() || !password) {
    return Promise.reject(
      new Error("First name, username, and password are required."),
    );
  }

  const fullName = `${firstName.trim()} ${lastName?.trim() || ""}`.trim();

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        token: "mock-jwt",
        user: {
          id: 1,
          firstName: firstName.trim(),
          lastName: lastName?.trim() || "",
          fullName,
          userName: userName.trim(),
          role: "STUDENT",
        },
      });
    }, 400);
  });
}

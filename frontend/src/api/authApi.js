// Temporary mock accounts until backend authentication is connected.
const mockUsers = [];

export function loginUser({ userName, password }) {
  if (!userName?.trim() || !password) {
    return Promise.reject(new Error("Username and password are required."));
  }

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const account = mockUsers.find(
        (user) =>
          user.userName.toLowerCase() === userName.trim().toLowerCase() &&
          user.password === password,
      );

      if (!account) {
        reject(new Error("Invalid username or password."));
        return;
      }

      resolve({
        token: `mock-jwt-${account.id}`,
        user: {
          id: account.id,
          firstName: account.firstName,
          lastName: account.lastName,
          fullName: account.fullName,
          userName: account.userName,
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

  if (password.length < 8) {
    return Promise.reject(
      new Error("Password must contain at least 8 characters."),
    );
  }

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const usernameExists = mockUsers.some(
        (user) => user.userName.toLowerCase() === userName.trim().toLowerCase(),
      );

      if (usernameExists) {
        reject(new Error("Username already exists."));
        return;
      }

      const fullName = `${firstName.trim()} ${lastName?.trim() || ""}`.trim();

      const account = {
        id: mockUsers.length + 1,
        firstName: firstName.trim(),
        lastName: lastName?.trim() || "",
        fullName,
        userName: userName.trim(),
        password,
      };

      mockUsers.push(account);

      resolve({
        token: `mock-jwt-${account.id}`,
        user: {
          id: account.id,
          firstName: account.firstName,
          lastName: account.lastName,
          fullName: account.fullName,
          userName: account.userName,
          role: "STUDENT",
        },
      });
    }, 400);
  });
}

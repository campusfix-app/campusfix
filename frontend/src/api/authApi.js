/* Mocked login until authentication is connected to the backend. */
export function loginUser({ email, password }) {
  if (!email?.trim() || !password) {
    return Promise.reject(new Error("Email and password are required."));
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

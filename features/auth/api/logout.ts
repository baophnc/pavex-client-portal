export class LogoutRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LogoutRequestError";
  }
}

export async function logout() {
  let response: Response;

  try {
    response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
  } catch {
    throw new LogoutRequestError(
      "Không thể kết nối máy chủ. Vui lòng thử lại.",
    );
  }

  if (!response.ok) {
    throw new LogoutRequestError("Không thể đăng xuất. Vui lòng thử lại.");
  }
}

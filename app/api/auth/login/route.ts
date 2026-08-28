import { currentUser, login, logout } from "@/lib/auth/backend";
import { parseLoginInput } from "@/lib/auth/contracts";
import {
  backendError,
  error,
  infrastructureError,
  json,
} from "@/lib/auth/responses";
import { setTokens } from "@/lib/auth/session";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return error("INVALID_REQUEST", "Dữ liệu đăng nhập không hợp lệ.", 400);
  }
  const input = parseLoginInput(body);
  if (!input)
    return error(
      "INVALID_REQUEST",
      "Vui lòng nhập email và mật khẩu hợp lệ.",
      400,
    );
  try {
    const auth = await login(input);
    if (!auth.ok)
      return auth.status === 401
        ? error(
            "INVALID_CREDENTIALS",
            "Email hoặc mật khẩu không chính xác.",
            401,
          )
        : backendError(auth);
    const user = await currentUser(auth.data.accessToken);
    if (!user.ok) {
      await logout(auth.data.refreshToken);
      return backendError(user);
    }
    const response = json({ authenticated: true, user: user.data });
    setTokens(response, auth.data);
    return response;
  } catch (cause) {
    return infrastructureError(cause, "login");
  }
}

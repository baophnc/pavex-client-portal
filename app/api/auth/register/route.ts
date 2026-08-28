import { register } from "@/lib/auth/backend";
import { parseRegisterInput } from "@/lib/auth/contracts";
import {
  backendError,
  error,
  infrastructureError,
  json,
} from "@/lib/auth/responses";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return error("INVALID_REQUEST", "Dữ liệu đăng ký không hợp lệ.", 400);
  }
  const input = parseRegisterInput(body);
  if (!input)
    return error(
      "INVALID_REGISTRATION",
      "Email không hợp lệ hoặc mật khẩu phải có ít nhất 8 ký tự.",
      400,
    );
  try {
    const result = await register(input);
    if (!result.ok)
      return result.status === 409
        ? error("EMAIL_EXISTS", "Email này đã được đăng ký.", 409)
        : backendError(result);
    return json({ registered: true, user: result.data }, 201);
  } catch (cause) {
    return infrastructureError(cause, "register");
  }
}

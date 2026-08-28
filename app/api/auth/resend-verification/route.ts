import type { NextRequest } from "next/server";

import { resendCustomerVerification } from "@/lib/auth/backend";
import { parseVerificationEmail } from "@/lib/auth/contracts";
import {
  authError,
  authJson,
  backendFailureResponse,
  infrastructureErrorResponse,
} from "@/lib/auth/responses";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return authError("INVALID_EMAIL", "Email không hợp lệ.", 400);
  }

  const email = parseVerificationEmail(body);

  if (!email) {
    return authError("INVALID_EMAIL", "Email không hợp lệ.", 400);
  }

  try {
    const result = await resendCustomerVerification(email);

    if (!result.ok) {
      return backendFailureResponse(result);
    }

    return authJson({ sent: true });
  } catch (error) {
    return infrastructureErrorResponse(error, "resend-verification");
  }
}

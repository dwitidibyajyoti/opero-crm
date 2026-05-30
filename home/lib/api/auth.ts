import {
  ACCESS_TOKEN_COOKIE,
  serverApiFetchWithToken,
} from "@/lib/api/server";

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = LoginPayload & {
  name: string;
};

export type LoginResponse = {
  access_token: string;
};

export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

export async function login(payload: LoginPayload) {
  return serverApiFetchWithToken<LoginResponse>("/auth/login", null, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function register(payload: RegisterPayload) {
  return serverApiFetchWithToken("/auth/register", null, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function forgotPassword(email: string) {
  return serverApiFetchWithToken<{ success: boolean; message: string }>("/auth/forgot-password", null, {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function verifyResetToken(token: string) {
  return serverApiFetchWithToken<{ valid: boolean }>(`/auth/verify-token?token=${encodeURIComponent(token)}`, null, {
    method: "GET",
  });
}

export async function resetPassword(payload: { token: string; password: string }) {
  return serverApiFetchWithToken<{ success: boolean; message: string }>("/auth/reset-password", null, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export { ACCESS_TOKEN_COOKIE };

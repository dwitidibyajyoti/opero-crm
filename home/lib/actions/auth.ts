"use server";

import { cookies } from "next/headers";

import {
  ACCESS_TOKEN_COOKIE,
  authCookieOptions,
  login,
  register,
} from "@/lib/api/auth";

type AuthResult = {
  error?: string;
};

function validatePassword(password: string): { isValid: boolean; error?: string } {
  if (password.length < 8) {
    return { isValid: false, error: "Password must be at least 8 characters long." };
  }
  if (!/[A-Z]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one uppercase letter." };
  }
  if (!/[a-z]/.test(password)) {
    return { isValid: false, error: "Password must contain at least one lowercase letter." };
  }
  if (!/\d/.test(password)) {
    return { isValid: false, error: "Password must contain at least one number." };
  }
  if (!/[!@#$%^&*(),.?":{}|<>_+\-=\[\]\\/;`']/.test(password)) {
    return { isValid: false, error: "Password must contain at least one special character." };
  }
  return { isValid: true };
}


function getFriendlyErrorMessage(error: any, defaultMsg: string): string {
  const errMsg = String(error?.message || "");
  const isNetworkError =
    errMsg.toLowerCase().includes("fetch") ||
    errMsg.toLowerCase().includes("econnrefused") ||
    errMsg.toLowerCase().includes("network") ||
    error?.code === "ECONNREFUSED";

  if (isNetworkError) {
    return "Failed to connect to the authentication server. Please check your internet connection or verify if the backend server is running.";
  }

  if (error?.status === 401) {
    return "Incorrect email or password. Please try again.";
  }

  if (error?.status === 409) {
    return "An account with this email address already exists.";
  }

  if (error?.status === 500) {
    return "An internal server error occurred on the authentication server. Please try again later.";
  }

  return error?.message || defaultMsg;
}

export async function loginAction(payload: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  try {
    const data = await login(payload);
    const cookieStore = await cookies();
    cookieStore.set(ACCESS_TOKEN_COOKIE, data.access_token, authCookieOptions);
    return {};
  } catch (error: any) {
    return { error: getFriendlyErrorMessage(error, "Unable to login. Please try again.") };
  }
}

export async function registerAction(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  try {
    const validation = validatePassword(payload.password);
    if (!validation.isValid) {
      return { error: validation.error };
    }

    await register(payload);
    return {};
  } catch (error: any) {
    return { error: getFriendlyErrorMessage(error, "Unable to create account. Please try again.") };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
}


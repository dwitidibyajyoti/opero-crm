import { serverApiFetch } from "@/lib/api/server";

export type UserProfile = {
  id: number;
  email: string;
  name?: string | null;
  company?: string | null;
  phone?: string | null;
  notes?: string | null;
  currency?: string | null;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UserProfileInput = {
  name: string;
  email: string;
  company?: string | null;
  phone?: string | null;
  notes?: string | null;
  currency?: string | null;
};

export async function getMe() {
  return serverApiFetch<UserProfile>("/users/me", { method: "GET" });
}

export async function updateMe(input: UserProfileInput) {
  return serverApiFetch<UserProfile>("/users/me", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

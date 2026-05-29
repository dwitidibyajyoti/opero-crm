"use server";

import { revalidatePath } from "next/cache";

import {
  UserProfile,
  UserProfileInput,
  getMe,
  updateMe,
} from "@/lib/api/user";

type ProfileActionResult = {
  profile?: UserProfile;
  error?: string;
};

export async function getProfileAction(): Promise<ProfileActionResult> {
  try {
    const profile = await getMe();
    return { profile };
  } catch (error: any) {
    return { error: error?.message || "Failed to fetch profile" };
  }
}

export async function updateProfileAction(
  input: UserProfileInput,
): Promise<ProfileActionResult> {
  try {
    const profile = await updateMe(input);
    revalidatePath("/app/profile");
    return { profile };
  } catch (error: any) {
    return { error: error?.message || "Failed to update profile" };
  }
}

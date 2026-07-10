import { redirect } from "next/navigation";
import { getServerAccessToken } from "@/lib/api/server";
import { getMe } from "@/lib/api/user";
import { OnboardingWizard } from "@/components/auth/OnboardingWizard";

export default async function OnboardingPage() {
  const token = await getServerAccessToken();

  if (!token) {
    redirect("/login");
  }

  let user;
  try {
    user = await getMe();
  } catch (error) {
    redirect("/login");
  }

  if (user && user.onboardingCompleted) {
    redirect("/app/clients");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-10">
      {/* Background gradients */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),transparent_28%),radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.12),transparent_20%)]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <OnboardingWizard />
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";

import { LogoutButton } from "@/components/crm/LogoutButton";
import { ThemeToggle } from "@/components/crm/ThemeToggle";
import { useCurrency } from "@/components/crm/CurrencyProvider";
import { Topbar } from "@/components/crm/Topbar";
import { PipelineSettings } from "@/components/crm/PipelineSettings";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { getProfileAction, updateProfileAction } from "@/lib/actions/profile";
import { CurrencySelect } from "@/components/crm/CurrencySelect";

type FormState = {
  name: string;
  email: string;
  company: string;
  phone: string;
  notes: string;
  currency: string;
};

export default function ProfilePage() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    company: "",
    phone: "",
    notes: "",
    currency: "INR",
  });

  const { setCurrency: setGlobalCurrency } = useCurrency();

  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const result = await getProfileAction();
        if (result.error) {
          setStatus({ type: "error", message: result.error });
        } else if (result.profile) {
          setForm({
            name: result.profile.name || "",
            email: result.profile.email || "",
            company: result.profile.company || "",
            phone: result.profile.phone || "",
            notes: result.profile.notes || "",
            currency: result.profile.currency || "INR",
          });
        }
      } catch (e: any) {
        setStatus({ type: "error", message: e?.message || "Failed to load user profile" });
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleChange = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (status) setStatus(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setStatus({ type: "error", message: "Full name is required" });
      return;
    }
    if (!form.email.trim()) {
      setStatus({ type: "error", message: "Email address is required" });
      return;
    }

    setStatus(null);
    startTransition(async () => {
      try {
        const result = await updateProfileAction({
          name: form.name.trim(),
          email: form.email.trim(),
          company: form.company.trim() || null,
          phone: form.phone.trim() || null,
          notes: form.notes.trim() || null,
          currency: form.currency,
        });

        if (result.error) {
          setStatus({ type: "error", message: result.error });
        } else {
          setStatus({ type: "success", message: "Profile updated successfully." });
          setGlobalCurrency(form.currency);
          if (result.profile) {
            setForm({
              name: result.profile.name || "",
              email: result.profile.email || "",
              company: result.profile.company || "",
              phone: result.profile.phone || "",
              notes: result.profile.notes || "",
              currency: result.profile.currency || "INR",
            });
          }
        }
      } catch (err: any) {
        setStatus({ type: "error", message: err?.message || "Failed to save profile changes" });
      }
    });
  };

  const isFormValid = form.name.trim() !== "" && form.email.trim() !== "";

  return (
    <>
      <Topbar title="Profile" subtitle="Update your details, preferences, and theme." />
      <main className="mx-auto w-full max-w-3xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <div className="space-y-6">
          <form onSubmit={handleSubmit}>
            <Card className="bg-white/[0.03]">
              <CardContent className="p-4 sm:p-8">
                <p className="text-lg font-semibold">Your details</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Update your contact details and professional settings below.
                </p>

                {status ? (
                  <div
                    className={`mt-6 flex items-start gap-3 rounded-lg border p-4 text-sm ${
                      status.type === "success"
                        ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-300"
                        : "border-rose-500/20 bg-rose-500/5 text-rose-300"
                    }`}
                  >
                    {status.type === "success" ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    )}
                    <div>{status.message}</div>
                  </div>
                ) : null}

                {isLoading ? (
                  <div className="flex h-64 items-center justify-center">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
                      <p className="text-sm text-muted-foreground">Loading your details...</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="full-name">Full name</Label>
                        <Input
                          id="full-name"
                          placeholder="Your name"
                          value={form.name}
                          onChange={(e) => handleChange("name", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => handleChange("email", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="company">Company</Label>
                        <Input
                          id="company"
                          placeholder="Studio / business name"
                          value={form.company}
                          onChange={(e) => handleChange("company", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          placeholder="+91 90000 00000"
                          value={form.phone}
                          onChange={(e) => handleChange("phone", e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="currency">Currency</Label>
                        <CurrencySelect
                          value={form.currency}
                          onChange={(code) => handleChange("currency", code)}
                        />
                        <p className="text-xs text-muted-foreground">
                          All deal values will be displayed in this currency.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-2">
                      <Label htmlFor="bio">Notes</Label>
                      <Textarea
                        id="bio"
                        placeholder="A short note about your workflow..."
                        value={form.notes}
                        onChange={(e) => handleChange("notes", e.target.value)}
                        rows={4}
                      />
                    </div>

                    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <Button asChild variant="outline" className="w-full sm:w-auto">
                        <Link href="/app">Back</Link>
                      </Button>
                      <Button
                        type="submit"
                        className="w-full sm:w-auto"
                        disabled={!isFormValid || isPending}
                      >
                        {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        {isPending ? "Saving changes..." : "Save changes"}
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </form>

          <Card className="bg-white/[0.03]">
            <CardContent className="p-4 sm:p-8">
              <p className="text-lg font-semibold">Appearance</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Defaults to your device theme. You can override it here.
              </p>

              <div className="mt-5">
                <ThemeToggle />
              </div>
            </CardContent>
          </Card>

          <PipelineSettings />

          <Card className="bg-white/[0.03]">
            <CardContent className="p-4 sm:p-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold">Session</p>
                  <p className="mt-1 text-sm text-muted-foreground">Clear local session data and return to login.</p>
                </div>
                <LogoutButton className="w-full sm:w-auto" />
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}

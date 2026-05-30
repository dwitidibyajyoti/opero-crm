"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, AlertCircle, CheckCircle2, ArrowLeft, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { verifyResetTokenAction, resetPasswordAction } from "@/lib/actions/auth";

const criteria = [
  { id: "length", label: "At least 8 characters", test: (pw: string) => pw.length >= 8 },
  { id: "uppercase", label: "At least one uppercase letter (A-Z)", test: (pw: string) => /[A-Z]/.test(pw) },
  { id: "lowercase", label: "At least one lowercase letter (a-z)", test: (pw: string) => /[a-z]/.test(pw) },
  { id: "number", label: "At least one number (0-9)", test: (pw: string) => /\d/.test(pw) },
  { id: "special", label: "At least one special character", test: (pw: string) => /[!@#$%^&*(),.?":{}|<>_+\-=\[\]\\/;`']/.test(pw) },
];

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [isVerifying, setIsVerifying] = useState(true);
  const [isValidToken, setIsValidToken] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Verify reset token on mount
  useEffect(() => {
    if (!token) {
      setIsVerifying(false);
      setIsValidToken(false);
      return;
    }

    async function checkToken() {
      try {
        const result = await verifyResetTokenAction(token);
        if (result.error || !result.valid) {
          setIsValidToken(false);
        } else {
          setIsValidToken(true);
        }
      } catch {
        setIsValidToken(false);
      } finally {
        setIsVerifying(false);
      }
    }

    checkToken();
  }, [token]);

  const isFormValid = password && confirmPassword && criteria.every(c => c.test(password)) && password === confirmPassword;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormValid || isSaving) return;

    setIsSaving(true);
    setError(null);

    try {
      const result = await resetPasswordAction({ token, password });
      if (result.error) {
        throw new Error(result.error);
      }
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || "Failed to update your password. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isVerifying) {
    return (
      <AuthCard title="Verifying link" description="Securing your reset channel...">
        <div className="flex h-40 flex-col items-center justify-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-sky-400" />
          <p className="text-sm text-muted-foreground animate-pulse">Checking token authenticity...</p>
        </div>
      </AuthCard>
    );
  }

  if (!isValidToken) {
    return (
      <AuthCard title="Reset Link Expired" description="The password reset window has closed.">
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-sm text-rose-400 shadow-lg shadow-rose-950/10 animate-in fade-in duration-300">
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
            <div className="space-y-1">
              <h5 className="font-semibold text-rose-200">Security Limit Reached</h5>
              <p className="text-rose-300/90 leading-relaxed">
                Reset links are valid for exactly 30 minutes. This link has expired, is invalid, or was already used.
              </p>
            </div>
          </div>

          <Button asChild className="w-full" size="lg">
            <Link href="/forgot-password">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Return to Forgot Password
            </Link>
          </Button>
        </div>
      </AuthCard>
    );
  }

  if (isSuccess) {
    return (
      <AuthCard title="Password Updated" description="Your password reset has been successfully completed.">
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400 shadow-lg shadow-emerald-950/10 animate-in fade-in duration-300">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
            <div className="space-y-1">
              <h5 className="font-semibold text-emerald-200">Success Status</h5>
              <p className="text-emerald-300/90 leading-relaxed">Your credentials are updated. You can now log into your account.</p>
            </div>
          </div>

          <Button asChild className="w-full" size="lg">
            <Link href="/login">
              Return to Login
            </Link>
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset Password" description="Enter your new credentials below.">
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400 shadow-lg shadow-rose-950/10 animate-in fade-in slide-in-from-top-2 duration-300">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
            <div className="space-y-0.5">
              <h5 className="font-semibold text-rose-200">Update Alert</h5>
              <p className="text-rose-300/90 leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">New Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 transition hover:text-foreground focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {password && (
              <div className="rounded-lg border border-white/5 bg-black/20 p-3 mt-2 space-y-2 text-xs transition-all duration-300">
                <p className="font-medium text-muted-foreground mb-1">Complexity requirements:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {criteria.map((c) => {
                    const met = c.test(password);
                    return (
                      <div
                        key={c.id}
                        className={`flex items-center gap-2 transition-colors duration-200 ${
                          met ? "text-emerald-400 font-medium" : "text-muted-foreground/60"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full transition-transform duration-200 ${
                            met ? "bg-emerald-400 scale-125" : "bg-muted-foreground/30"
                          }`}
                        />
                        <span>{c.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm Password</Label>
            <div className="relative">
              <Input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 transition hover:text-foreground focus:outline-none"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={!isFormValid || isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSaving ? "Saving..." : "Reset Password"}
        </Button>
      </form>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-10">
      {/* Premium ambient glows */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),transparent_28%),radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.12),transparent_20%)]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <div className="w-full max-w-md">
        <React.Suspense fallback={
          <AuthCard title="Loading reset page" description="Initializing secure connection...">
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
            </div>
          </AuthCard>
        }>
          <ResetPasswordContent />
        </React.Suspense>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Chrome, Github, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { loginAction, registerAction } from "@/lib/actions/auth";

type AuthMode = "login" | "signup";

type AuthFormProps = {
  mode: AuthMode;
};

const initialValues = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const criteria = [
  { id: "length", label: "At least 8 characters", test: (pw: string) => pw.length >= 8 },
  { id: "uppercase", label: "At least one uppercase letter (A-Z)", test: (pw: string) => /[A-Z]/.test(pw) },
  { id: "lowercase", label: "At least one lowercase letter (a-z)", test: (pw: string) => /[a-z]/.test(pw) },
  { id: "number", label: "At least one number (0-9)", test: (pw: string) => /\d/.test(pw) },
  { id: "special", label: "At least one special character", test: (pw: string) => /[!@#$%^&*(),.?":{}|<>_+\-=\[\]\\/;`']/.test(pw) },
];

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isSignup = mode === "signup";

  const isDisabled = isSignup
    ? !values.name || !values.email || !values.password || !values.confirmPassword
    : !values.email || !values.password;

  function updateField(field: keyof typeof initialValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isDisabled || isLoading) {
      return;
    }

    if (isSignup) {
      const isPasswordValid = criteria.every(c => c.test(values.password));
      if (!isPasswordValid) {
        setError("Password does not meet the complexity requirements.");
        return;
      }
      if (values.password !== values.confirmPassword) {
        setError("Passwords do not match");
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = isSignup
        ? await registerAction({
            name: values.name,
            email: values.email,
            password: values.password,
          })
        : await loginAction({
            email: values.email,
            password: values.password,
          });

      if (result.error) {
        throw new Error(result.error);
      }

      if (isSignup) {
        router.push("/onboarding");
      } else {
        router.push("/app/clients");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400 shadow-lg shadow-rose-950/10 animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
          <div className="space-y-0.5">
            <h5 className="font-semibold text-rose-200">Authentication Alert</h5>
            <p className="text-rose-300/90 leading-relaxed">{error}</p>
          </div>
        </div>
      )}
      <div className="space-y-4">
        {isSignup ? (
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="Alex Morgan"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
            />
          </div>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password">Password</Label>
            {!isSignup ? (
              <Link
                href="/forgot-password"
                className="text-xs text-muted-foreground transition hover:text-foreground"
              >
                Forgot password?
              </Link>
            ) : null}
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder={isSignup ? "Create a password" : "Enter your password"}
              value={values.password}
              onChange={(event) => updateField("password", event.target.value)}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 transition hover:text-foreground focus:outline-none"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {isSignup && values.password && (
            <div className="rounded-lg border border-white/5 bg-black/20 p-3 mt-2 space-y-2 text-xs transition-all duration-300">
              <p className="font-medium text-muted-foreground mb-1">Password requirements:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {criteria.map((c) => {
                  const met = c.test(values.password);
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

        {isSignup ? (
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm password</Label>
            <div className="relative">
              <Input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={values.confirmPassword}
                onChange={(event) => updateField("confirmPassword", event.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/60 transition hover:text-foreground focus:outline-none"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        ) : null}
      </div>


      <Button type="submit" className="w-full" size="lg" disabled={isDisabled || isLoading}>
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {isLoading ? (isSignup ? "Creating account..." : "Logging in...") : isSignup ? "Sign Up" : "Login"}
      </Button>

      {!isSignup ? (
        <div className="space-y-4">
          <div className="relative">
            <Separator />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-3 text-xs uppercase tracking-[0.24em] text-muted-foreground">
              or continue with
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Button type="button" variant="outline" className="w-full">
              <Chrome className="mr-2 h-4 w-4" />
              Google
            </Button>
            <Button type="button" variant="outline" className="w-full">
              <Github className="mr-2 h-4 w-4" />
              GitHub
            </Button>
          </div>
        </div>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        {isSignup ? "Already have an account? " : "Don't have an account? "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-medium text-foreground transition hover:text-sky-200"
        >
          {isSignup ? "Login" : "Sign up"}
        </Link>
      </p>
    </form>
  );
}

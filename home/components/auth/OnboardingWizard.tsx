"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Youtube, 
  Twitter, 
  Search, 
  Users, 
  HelpCircle,
  Plus, 
  Trash2, 
  Lock, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Loader2, 
  AlertCircle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completeOnboardingAction } from "@/lib/actions/auth";

const REFERRAL_OPTIONS = [
  { id: "YouTube", label: "YouTube", icon: Youtube, color: "hover:border-red-500/30 hover:bg-red-500/5 hover:text-red-400" },
  { id: "Twitter/X", label: "Twitter / X", icon: Twitter, color: "hover:border-sky-400/30 hover:bg-sky-400/5 hover:text-sky-400" },
  { id: "Google", label: "Google Search", icon: Search, color: "hover:border-emerald-500/30 hover:bg-emerald-500/5 hover:text-emerald-400" },
  { id: "Friend", label: "A Friend", icon: Users, color: "hover:border-indigo-500/30 hover:bg-indigo-500/5 hover:text-indigo-400" },
  { id: "Other", label: "Other Source", icon: HelpCircle, color: "hover:border-amber-500/30 hover:bg-amber-500/5 hover:text-amber-400" },
];

const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
];

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [referral, setReferral] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [stages, setStages] = useState<string[]>([
    "Lead",
    "Contacted",
    "Proposal Sent",
  ]);
  const [newStage, setNewStage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNext = () => {
    if (step === 1 && !referral) {
      setError("Please select how you heard about us.");
      return;
    }
    setError(null);
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setError(null);
    setStep((prev) => prev - 1);
  };

  const addStage = () => {
    const trimmed = newStage.trim();
    if (!trimmed) return;
    if (stages.length >= 8) {
      setError("You can add a maximum of 8 custom open stages.");
      return;
    }
    if (stages.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
      setError("This stage name already exists.");
      return;
    }
    setError(null);
    setStages([...stages, trimmed]);
    setNewStage("");
  };

  const removeStage = (indexToRemove: number) => {
    if (stages.length <= 1) {
      setError("You must have at least 1 custom open stage.");
      return;
    }
    setError(null);
    setStages(stages.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async () => {
    if (stages.length === 0) {
      setError("Please add at least one stage.");
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const result = await completeOnboardingAction({
        referralSource: referral,
        currency,
        dealStages: stages,
      });

      if (result.error) {
        throw new Error(result.error);
      }

      router.push("/app/clients");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg border border-white/10 bg-card/85 shadow-glow rounded-3xl p-6 sm:p-8 relative overflow-hidden backdrop-blur-md">
      {/* Background ambient accents */}
      <div className="absolute -top-10 -right-10 w-24 h-24 bg-sky-500/10 blur-2xl rounded-full pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-violet-500/10 blur-2xl rounded-full pointer-events-none" />

      {/* Header and progress */}
      <div className="space-y-4 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Onboarding Setup</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Customize your ClientLane experience</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-white/5 border border-white/10 rounded-full text-slate-300">
            Step {step} of 3
          </span>
        </div>

        {/* Custom Progress Bar */}
        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden flex gap-1">
          <div className={`h-full transition-all duration-300 rounded-full ${step >= 1 ? "w-1/3 bg-sky-500" : "w-0 bg-transparent"}`} />
          <div className={`h-full transition-all duration-300 rounded-full ${step >= 2 ? "w-1/3 bg-sky-500" : "w-0 bg-white/5"}`} />
          <div className={`h-full transition-all duration-300 rounded-full ${step >= 3 ? "w-1/3 bg-sky-500" : "w-0 bg-white/5"}`} />
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-400 animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
          <div className="space-y-0.5">
            <h5 className="font-semibold text-rose-200">Onboarding Info</h5>
            <p className="text-rose-300/95 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Step Contents */}
      <div className="min-h-[220px] transition-all duration-300">
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-white">How did you find ClientLane?</h3>
              <p className="text-xs text-muted-foreground">Select one option to help us understand where our users come from.</p>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {REFERRAL_OPTIONS.map((opt) => {
                const IconComponent = opt.icon;
                const isSelected = referral === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setReferral(opt.id);
                      setError(null);
                    }}
                    type="button"
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border text-sm font-medium transition-all duration-300 ${opt.color} ${
                      isSelected 
                        ? "border-sky-500 bg-sky-500/10 text-sky-400 shadow-md shadow-sky-950/10" 
                        : "border-white/5 bg-black/15 text-slate-300 hover:scale-[1.01]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <IconComponent className="h-5 w-5 shrink-0" />
                      <span>{opt.label}</span>
                    </div>
                    {isSelected && (
                      <div className="h-5 w-5 rounded-full bg-sky-500 flex items-center justify-center text-white shrink-0">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-white">Select your primary currency</h3>
              <p className="text-xs text-muted-foreground">This currency will be used for deal values and invoice calculations.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {CURRENCIES.map((curr) => {
                const isSelected = currency === curr.code;
                return (
                  <button
                    key={curr.code}
                    onClick={() => setCurrency(curr.code)}
                    type="button"
                    className={`flex flex-col items-center justify-center p-5 rounded-2xl border text-center transition-all duration-300 ${
                      isSelected
                        ? "border-sky-500 bg-sky-500/10 text-sky-400 shadow-md shadow-sky-950/10 scale-[1.02]"
                        : "border-white/5 bg-black/15 text-slate-300 hover:border-white/10 hover:bg-white/[0.02]"
                    }`}
                  >
                    <span className="text-2xl font-bold mb-1">{curr.symbol}</span>
                    <span className="text-sm font-bold tracking-wide text-white">{curr.code}</span>
                    <span className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">{curr.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-white">Customize your pipeline stages</h3>
              <p className="text-xs text-muted-foreground">Define the stages of your sales funnel. You can add up to 8 custom stages.</p>
            </div>

            {/* Input field to add custom stages */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  placeholder="e.g. Initial Call, Meeting Scheduled"
                  value={newStage}
                  onChange={(e) => setNewStage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addStage();
                    }
                  }}
                  maxLength={30}
                  className="bg-black/10 border-white/10 focus:border-sky-500 text-sm h-10"
                />
              </div>
              <Button type="button" onClick={addStage} className="h-10 px-4 bg-sky-500 hover:bg-sky-600 text-white flex items-center gap-1.5 shrink-0 rounded-xl">
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>

            {/* List of stages */}
            <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
              {stages.map((stageName, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/5 text-[10px] font-bold text-slate-400">
                      {idx + 1}
                    </span>
                    <span className="font-medium text-slate-200">{stageName}</span>
                  </div>
                  <button
                    onClick={() => removeStage(idx)}
                    type="button"
                    className="text-muted-foreground hover:text-rose-400 p-1 rounded-lg hover:bg-white/5 transition-all"
                    title="Remove stage"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}

              {/* Locked System Stages WON/LOST */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-sm select-none opacity-80">
                <div className="flex items-center gap-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/10 text-[10px] font-bold text-emerald-400">
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="font-medium text-emerald-300">Won</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-500/70 font-semibold px-2 py-0.5 rounded-md bg-emerald-500/5 border border-emerald-500/10">
                  <Lock className="h-3.5 w-3.5" />
                  Locked
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-rose-500/5 border border-rose-500/10 text-sm select-none opacity-80">
                <div className="flex items-center gap-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500/10 text-[10px] font-bold text-rose-400">
                    ✕
                  </span>
                  <span className="font-medium text-rose-300">Lost</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-rose-500/70 font-semibold px-2 py-0.5 rounded-md bg-rose-500/5 border border-rose-500/10">
                  <Lock className="h-3.5 w-3.5" />
                  Locked
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-4 mt-8 pt-4 border-t border-white/5">
        {step > 1 ? (
          <Button
            onClick={handleBack}
            variant="outline"
            className="flex items-center gap-1.5 border-white/10 text-slate-300 hover:text-white"
            disabled={isLoading}
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>
        ) : (
          <div />
        )}

        {step < 3 ? (
          <Button
            onClick={handleNext}
            className="bg-sky-500 hover:bg-sky-600 text-white flex items-center gap-1.5 rounded-xl px-5"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            className="bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1.5 rounded-xl px-6"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Setting up...
              </>
            ) : (
              <>
                Finish Setup
                <Check className="h-4 w-4" />
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

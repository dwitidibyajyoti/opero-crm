'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { requestOtpAction, verifyOtpAction } from '@/lib/actions/admin';

type Step = 'email' | 'otp';

// ── Full-screen verification overlay ────────────
function VerifyingOverlay() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070b14]/90 backdrop-blur-md">
      {/* Pulsing ring */}
      <div className="relative flex items-center justify-center mb-8">
        <div className="absolute w-24 h-24 rounded-full border-2 border-violet-500/20 animate-ping" />
        <div className="absolute w-16 h-16 rounded-full border-2 border-violet-400/30 animate-ping [animation-delay:0.3s]" />
        <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-[0_0_40px_rgba(124,58,237,0.5)]">
          <svg
            className="w-6 h-6 text-white animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="opacity-90"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        </div>
      </div>

      <p className="text-white text-lg font-semibold mb-1">Verifying OTP</p>
      <p className="text-slate-400 text-sm">Please wait, authenticating your session…</p>

      {/* Progress dots */}
      <div className="flex gap-1.5 mt-6">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce"
            style={{ animationDelay: `${i * 0.18}s` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);   // for send-OTP button
  const [verifying, setVerifying] = useState(false); // for full-screen overlay
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ── Step 1: Request OTP ──────────────────────
  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await requestOtpAction(email);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setSuccess('OTP sent! Check your inbox.');
      setStep('otp');
    }
  }

  // ── Step 2: Verify OTP ───────────────────────
  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const code = otp.join('');
    if (code.length !== 6) {
      setError('Please enter the complete 6-digit OTP.');
      return;
    }
    // Show full-screen overlay immediately
    setVerifying(true);
    const result = await verifyOtpAction(email, code);
    if (result.error) {
      setVerifying(false);
      setError(result.error);
    } else {
      // Keep overlay visible while Next.js navigates
      router.push('/admin/dashboard');
    }
  }

  // ── OTP input handlers ───────────────────────
  function handleOtpChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  }

  function handleOtpPaste(e: React.ClipboardEvent) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      e.preventDefault();
    }
  }

  function resetToEmail() {
    setStep('email');
    setError('');
    setSuccess('');
    setOtp(['', '', '', '', '', '']);
  }

  return (
    <>
      {/* Full-screen verifying overlay */}
      {verifying && <VerifyingOverlay />}

      <main className="min-h-screen flex items-center justify-center bg-[#070b14] overflow-hidden relative px-4">
        {/* Ambient glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-violet-600/20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] bg-indigo-700/15 blur-[100px] rounded-full pointer-events-none" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative z-10 w-full max-w-md">
          {/* Badge */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/25 rounded-2xl px-5 py-2.5">
              <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              <span className="text-violet-300 text-sm font-semibold tracking-wider uppercase">Admin Console</span>
            </div>
          </div>

          {/* Card */}
          <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-[0_0_80px_rgba(99,102,241,0.08)]">
            {step === 'email' ? (
              <>
                <div className="mb-8">
                  <h1 className="text-2xl font-bold text-white mb-2">Admin Sign In</h1>
                  <p className="text-slate-400 text-sm">Enter your admin email to receive a one-time password.</p>
                </div>

                <form onSubmit={handleRequestOtp} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2" htmlFor="admin-email">
                      Email Address
                    </label>
                    <input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder=""
                      required
                      className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm outline-none focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20 transition-all"
                    />
                  </div>

                  {error && (
                    <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 text-red-400 text-sm">
                      {error}
                    </div>
                  )}

                  <button
                    id="send-otp-btn"
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3 text-sm transition-all duration-200 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Sending OTP…
                      </span>
                    ) : (
                      'Send OTP →'
                    )}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="mb-8">
                  <button
                    onClick={resetToEmail}
                    disabled={verifying}
                    className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm mb-5 transition-colors disabled:pointer-events-none"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                  </button>
                  <h1 className="text-2xl font-bold text-white mb-2">Enter OTP</h1>
                  <p className="text-slate-400 text-sm">
                    We sent a 6-digit code to{' '}
                    <span className="text-violet-400 font-medium">{email}</span>
                  </p>
                </div>

                {success && (
                  <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3 text-emerald-400 text-sm mb-5">
                    ✓ {success}
                  </div>
                )}

                <form onSubmit={handleVerifyOtp} className="space-y-6">
                  {/* OTP boxes */}
                  <div className="flex gap-3 justify-center" onPaste={handleOtpPaste}>
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        id={`otp-${i}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        disabled={verifying}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        className="w-12 h-14 text-center text-xl font-bold bg-white/[0.06] border border-white/10 rounded-xl text-white outline-none focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20 transition-all caret-transparent disabled:opacity-40 disabled:pointer-events-none"
                      />
                    ))}
                  </div>

                  {error && (
                    <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 text-red-400 text-sm flex items-start gap-2">
                      <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {error}
                    </div>
                  )}

                  <button
                    id="verify-otp-btn"
                    type="submit"
                    disabled={verifying || otp.join('').length !== 6}
                    className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3 text-sm transition-all duration-200 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
                  >
                    Access Dashboard →
                  </button>

                  <p className="text-center text-slate-500 text-xs">
                    Didn&apos;t receive it?{' '}
                    <button
                      type="button"
                      disabled={verifying}
                      onClick={resetToEmail}
                      className="text-violet-400 hover:text-violet-300 underline disabled:opacity-40"
                    >
                      Resend OTP
                    </button>
                  </p>
                </form>
              </>
            )}
          </div>

          <p className="text-center text-slate-600 text-xs mt-6">
            ClientLane Admin Panel · Secured by OTP Authentication
          </p>
        </div>
      </main>
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/store/auth-context";
import { AuthShell } from "@/components/auth/auth-shell";

function getErrorMessage(err: unknown): string {
  if (typeof err === "object" && err !== null) {
    const anyErr = err as { response?: { data?: { message?: string | string[] } }; message?: string };
    const msg = anyErr.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(", ");
    if (typeof msg === "string" && msg) return msg;
    if (typeof anyErr.message === "string" && anyErr.message) return anyErr.message;
  }
  return "রেজিস্ট্রেশন করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।";
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4 7l8 6 8-6" />
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2.2" />
      <path d="M8 10V7a4 4 0 1 1 8 0v3" />
    </svg>
  );
}

function EyeIcon({ off }: { off?: boolean }) {
  return off ? (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.8 2.8" />
      <path d="M9.5 5.1A10.4 10.4 0 0 1 12 4.8c5 0 8.7 3.8 9.7 6.2a9.7 9.7 0 0 1-3.2 4.2M6.2 6.3C3.8 7.7 2.4 9.8 2 11c.6 1.6 2.7 4.2 5.8 5.7A10.5 10.5 0 0 0 12 17.8c.8 0 1.6-.1 2.4-.3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
      <circle cx="12" cy="12" r="2.7" />
    </svg>
  );
}

function passwordScore(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export default function RegisterPage() {
  const { user, loading, register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, user, router]);

  const score = useMemo(() => passwordScore(password), [password]);
  const strengthLabel = score <= 1 ? "দুর্বল" : score === 2 ? "মাঝারি" : "ভালো";
  const strengthColor = score <= 1 ? "bg-[#d8897f]" : score === 2 ? "bg-[#d6b46a]" : "bg-[#4f8f72]";
  const passwordsMatch = confirm.length > 0 && password === confirm;
  const passwordsMismatch = confirm.length > 0 && password !== confirm;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("পাসওয়ার্ড দুটি মিলছে না।");
      return;
    }
    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      router.replace("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow="নতুন শুরু"
      title="আপনার অ্যাকাউন্ট তৈরি করুন"
      description="কয়েকটি তথ্য দিন, তারপরই খতিয়ান ও দলিল পরিচালনা শুরু করুন।"
      footerPrompt="ইতিমধ্যে অ্যাকাউন্ট আছে?"
      footerLinkLabel="লগইন করুন"
      footerHref="/login"
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label htmlFor="reg-name" className="auth-label">পূর্ণ নাম</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7a877f]">
              <UserIcon />
            </span>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="auth-input !pl-11"
              placeholder="আপনার পুরো নাম"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="auth-label">ইমেইল ঠিকানা</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7a877f]">
              <MailIcon />
            </span>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="auth-input !pl-11"
              placeholder="name@example.com"
            />
          </div>
        </div>

        <div>
          <div className="mb-[0.45rem] flex items-center justify-between gap-3">
            <label htmlFor="reg-password" className="text-[0.86rem] font-semibold text-[#2f3f36]">পাসওয়ার্ড</label>
            <span className="text-xs text-[var(--ink-muted)]">কমপক্ষে ৮ অক্ষর</span>
          </div>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7a877f]">
              <LockIcon />
            </span>
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-input !pl-11 !pr-11"
              placeholder="একটি শক্তিশালী পাসওয়ার্ড দিন"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#6f7c74] transition hover:bg-[var(--paper-warm)] hover:text-[var(--forest)]"
              aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
            >
              <EyeIcon off={showPassword} />
            </button>
          </div>
          {password.length > 0 && (
            <div className="mt-2.5 flex items-center gap-3">
              <div className="flex flex-1 gap-1.5" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${i < score ? strengthColor : "bg-[#e6ddd0]"}`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-medium text-[var(--ink-muted)]">{strengthLabel}</span>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="reg-confirm" className="auth-label">পাসওয়ার্ড নিশ্চিত করুন</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7a877f]">
              <LockIcon />
            </span>
            <input
              id="reg-confirm"
              type={showConfirm ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={`auth-input !pl-11 !pr-11 ${passwordsMismatch ? "!border-[#d8a9a2] focus:!shadow-[0_0_0_4px_rgba(184,74,58,0.08)]" : ""} ${passwordsMatch ? "!border-[#9fc2ae]" : ""}`}
              placeholder="পাসওয়ার্ডটি আবার লিখুন"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#6f7c74] transition hover:bg-[var(--paper-warm)] hover:text-[var(--forest)]"
              aria-label={showConfirm ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
            >
              <EyeIcon off={showConfirm} />
            </button>
          </div>
          {passwordsMismatch && <p className="mt-2 text-xs text-[#a34539]">পাসওয়ার্ড দুটি এখনো মিলেনি।</p>}
          {passwordsMatch && <p className="mt-2 text-xs text-[#3f7a61]">পাসওয়ার্ড মিলেছে।</p>}
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-xl border border-[#efcfc9] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[#8f2f24]">
            <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-[#f6ddda] text-[11px] font-bold">!</span>
            <p className="leading-6">{error}</p>
          </div>
        )}

        <button type="submit" disabled={submitting} className="auth-submit">
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              অ্যাকাউন্ট তৈরি হচ্ছে...
            </span>
          ) : (
            "অ্যাকাউন্ট তৈরি করুন"
          )}
        </button>

        <p className="pt-1 text-center text-xs leading-6 text-[#7a857d]">
          রেজিস্ট্রেশন করে আপনি আমাদের শর্তাবলী ও গোপনীয়তা নীতিতে সম্মতি দিচ্ছেন।
        </p>
      </form>
    </AuthShell>
  );
}

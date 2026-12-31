"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { AlertBanner } from "@/components/admin/AdminPrimitives";
import { cmsAuthService } from "@/services/cms.service";

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAdminAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/admin");
    }
  }, [authLoading, user, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }

    setSubmitting(true);
    try {
      await cmsAuthService.login(trimmedEmail, password);
      await refreshUser();
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-8">
      <div className="w-full max-w-sm rounded border border-[#E2E8F0] bg-[#FFFFFF] p-6">
        <div className="mb-6 flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo.png"
            alt="Mero Digital Sathi"
            className="h-9 w-9 rounded-full object-contain"
          />
          <div>
            <h1 className="text-base font-bold text-[#0F172A]">Mero Digital Sathi</h1>
            <p className="text-xs text-[#64748B]">Editorial CMS Sign In</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && <AlertBanner type="error" message={error} />}

          <div>
            <label htmlFor="admin-email" className="mb-1 block text-xs font-semibold text-[#0F172A]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@merodigitalsathi.com"
                className="w-full rounded border border-[#E2E8F0] bg-[#FFFFFF] py-2 pl-9 pr-3 text-sm text-[#0F172A] outline-none focus:border-[#0B4EA2]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1 block text-xs font-semibold text-[#0F172A]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded border border-[#E2E8F0] bg-[#FFFFFF] py-2 pl-9 pr-10 text-sm text-[#0F172A] outline-none focus:border-[#0B4EA2]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#64748B] hover:text-[#0F172A]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded bg-[#0B4EA2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#083F85] disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-[#64748B]">
          Authorized editorial staff only. Contact an administrator for account access.
        </p>
      </div>
    </div>
  );
}

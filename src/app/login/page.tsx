"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import SignInButton from "@/components/SignInButton";

// Komponen utama yang menggunakan useSearchParams
function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const nextPath = searchParams.get("next") || "/dashboard";
  const hasNextParam = searchParams.has("next");

  const [loginSuccess, setLoginSuccess] = useState(false);

  // Auto-redirect kalau sudah login DAN buka /auth tanpa ?next
  useEffect(() => {
    const hasToken = document.cookie
      ?.split("; ")
      ?.some((row) => row.startsWith("access_token="));

    if (hasToken && !hasNextParam) {
      router.replace("/dashboard");
    }
  }, [router, hasNextParam]);

  // Redirect setelah login sukses
  useEffect(() => {
    if (loginSuccess) {
      router.push(nextPath);
    }
  }, [loginSuccess, nextPath, router]);

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="bg-white border border-gray-200 shadow-lg rounded-2xl p-8 w-full max-w-md text-center">

        <h1 className="text-2xl font-bold mb-2">Masuk ke Akun</h1>
        <p className="text-gray-500 mb-6">
          Gunakan akun Google kamu untuk login.
        </p>

        <SignInButton onLoginSuccess={() => setLoginSuccess(true)} />

        <p className="text-xs text-gray-400 mt-6">
          Dengan melanjutkan, kamu menyetujui kebijakan privasi aplikasi.
        </p>
      </div>
    </main>
  );
}

// Komponen utama dengan Suspense boundary
export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
        <div className="bg-white border border-gray-200 shadow-lg rounded-2xl p-8 w-full max-w-md text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-6 h-6 border-3 border-gray-400 border-t-blue-500 rounded-full animate-spin" />
          </div>
          <p className="text-gray-500">Memuat halaman...</p>
        </div>
      </div>
    }>
      <AuthContent />
    </Suspense>
  );
}
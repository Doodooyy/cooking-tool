'use client';

import { signIn } from "next-auth/react";
import React, { useState } from 'react';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import Link from 'next/link';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    setError('');
    setIsLoading(true);
    // Simulate auth
    setTimeout(() => setIsLoading(false), 1500);
  };

  const handleGoogleSignup = () => {
    signIn("google", { redirectTo: "/dashboard" });
  };

  return (
    <section className="min-h-screen w-full overflow-hidden relative flex flex-col">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260703_053131_1ec3dd1c-d627-44fb-ab20-6e1fce41b0d5.mp4" type="video/mp4" />
      </video>

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/30 z-0"></div>

      {/* Header */}
      <header className="relative z-10 w-full px-5 sm:px-8 py-5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 cursor-pointer">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 12L12 22L22 12L12 2Z" fill="white" fillOpacity="0.5" />
            <path d="M12 6L6 12L12 18L18 12L12 6Z" fill="white" fillOpacity="0.9" />
          </svg>
          <span className="text-white text-lg sm:text-xl font-medium tracking-tight">
            Cooking Assistant Tool
          </span>
        </Link>
        <div className="hidden sm:flex items-center gap-4 text-sm">
          <span className="text-white/60">Already have an account?</span>
          <Link href="/login" className="text-white hover:text-white/80 font-medium transition-colors">
            Log in
          </Link>
        </div>
      </header>

      {/* Main Form */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-5 py-12">
        <div className="w-full max-w-[420px] liquid-glass rounded-3xl p-8 sm:p-10 shadow-2xl animate-[fade-in-up_500ms_ease-out]">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-white mb-2">
              Make your kitchen smarter.
            </h1>
            <p className="text-sm sm:text-base text-white/60">
              Set up your pantry and let us handle the guesswork.
            </p>
          </div>

          <button
            onClick={handleGoogleSignup}
            type="button"
            className="w-full bg-white hover:bg-white/90 text-gray-900 rounded-full py-3 px-4 font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 my-6 opacity-60">
            <div className="flex-1 h-px bg-white/20"></div>
            <span className="text-white/60 text-xs">or</span>
            <div className="flex-1 h-px bg-white/20"></div>
          </div>

          <form onSubmit={handleSignup} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-white/80 text-sm pl-1">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Chef Gordon"
                className="w-full bg-black/20 text-white border border-white/20 rounded-xl px-4 py-3 outline-none placeholder:text-white/40 focus:border-white/50 focus:bg-black/30 transition-all text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-white/80 text-sm pl-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-black/20 text-white border border-white/20 rounded-xl px-4 py-3 outline-none placeholder:text-white/40 focus:border-white/50 focus:bg-black/30 transition-all text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-white/80 text-sm pl-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="••••••••"
                  className="w-full bg-black/20 text-white border border-white/20 rounded-xl px-4 py-3 outline-none placeholder:text-white/40 focus:border-white/50 focus:bg-black/30 transition-all text-sm pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-white/80 text-sm pl-1">Confirm password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="••••••••"
                  className={`w-full bg-black/20 text-white border rounded-xl px-4 py-3 outline-none placeholder:text-white/40 focus:bg-black/30 transition-all text-sm pr-11 ${error ? 'border-red-500/50 focus:border-red-500' : 'border-white/20 focus:border-white/50'}`}
                />
              </div>
              {error && (
                <p className="text-red-400 text-xs pl-1 mt-1">{error}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-white hover:bg-white/90 text-gray-900 rounded-full py-3 font-semibold mt-4 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <LoaderCircle className="w-4 h-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create account'
              )}
            </button>
          </form>

          <div className="mt-8 text-center sm:hidden text-sm">
            <span className="text-white/60">Already have an account? </span>
            <Link href="/login" className="text-white font-medium hover:underline">
              Log in
            </Link>
          </div>
        </div>
      </main>

      <style jsx global>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}

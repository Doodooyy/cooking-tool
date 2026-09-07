"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton({ children, className }: { children?: React.ReactNode, className?: string }) {
  return (
    <button
      onClick={() =>
        signOut({
          redirectTo: "/"
        })
      }
      className={className || "rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 transition hover:bg-white/90"}
    >
      {children || "Sign out"}
    </button>
  );
}
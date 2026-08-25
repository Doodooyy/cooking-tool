import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, signIn, signOut, auth } = NextAuth({
    trustHost: true,
    providers: [
        Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
        }),
    ],
    callbacks: {
        async signIn({ user }) {
            // Upsert user in MongoDB via the FastAPI backend
            try {
                const res = await fetch("http://localhost:8000/api/users", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: user.name || "",
                        email: user.email || "",
                        image: user.image || "",
                        provider: "google",
                    }),
                });

                if (!res.ok) {
                    console.error("[auth] Failed to upsert user:", await res.text());
                    return false;
                }

                return true;
            } catch (error) {
                console.error("[auth] Error calling backend:", error);
                // Still allow sign-in even if backend is down
                return true;
            }
        },
    },
});
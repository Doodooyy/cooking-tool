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
        async signIn({ user, account }) {
            console.log({
                name: user.name,
                email: user.email,
                image: user.image,
                provider: account?.provider,
                providerAccountId: account?.providerAccountId,
            });

            try {
                if (!account?.providerAccountId || !account.provider) {
                    console.error("[auth] Missing provider identity");
                    return false;
                }

                const response = await fetch(
                    "http://localhost:8000/api/users/sync",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json",
                            "X-Internal-Secret":
                                process.env.BACKEND_API_SECRET!,
                        },

                        body: JSON.stringify({
                            name: user.name ?? "",
                            email: user.email ?? "",
                            image: user.image ?? "",
                            provider: account.provider,
                            provider_account_id:
                                account.providerAccountId,
                        }),
                    }
                );

                if (!response.ok) {
                    console.error(
                        "[auth] Failed to sync user:",
                        await response.text()
                    );

                    return false;
                }

                return true;
            } catch (error) {
                console.error(
                    "[auth] Backend error:",
                    error
                );

                return false;
            }
        },

        async jwt({ token, account }) {
            if (account) {
                token.provider = account.provider;
                token.providerAccountId =
                    account.providerAccountId;
            }

            return token;
        },

        async session({ session, token }) {
            if (session.user) {
                session.user.provider = token.provider as string | undefined;
                session.user.providerAccountId = token.providerAccountId as string | undefined;
            }

            return session;
        },
    },
});
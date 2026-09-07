import { NextResponse } from "next/server";
import { auth } from "@/auth";

export async function GET() {
    const session = await auth();

    if (!session?.user?.provider || !session?.user?.providerAccountId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { provider, providerAccountId } = session.user;
    const backendSecret = process.env.BACKEND_API_SECRET;

    if (!backendSecret) {
        console.error("Missing BACKEND_API_SECRET");
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }

    try {
        const url = new URL("http://localhost:8000/api/users/me");
        url.searchParams.append("provider", provider);
        url.searchParams.append("provider_account_id", providerAccountId);

        const res = await fetch(url.toString(), {
            headers: {
                "X-Internal-Secret": backendSecret,
            },
        });

        if (!res.ok) {
            const errorText = await res.text();
            console.error("Backend error:", res.status, errorText);
            return NextResponse.json({ error: "Backend error" }, { status: res.status });
        }

        const data = await res.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error("Failed to fetch user from backend:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

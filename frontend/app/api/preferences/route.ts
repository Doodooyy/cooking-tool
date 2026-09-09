import { auth } from "@/auth";
import { NextRequest, NextResponse } from "next/server";

const getBackendContext = async () => {
    const session = await auth();
    if (!session?.user?.provider || !session?.user?.providerAccountId) {
        return null;
    }
    const backendUrl = process.env.BACKEND_URL || "http://127.0.0.1:8000";
    const apiSecret = process.env.BACKEND_API_SECRET || process.env.INTERNAL_API_SECRET || "";
    
    return {
        provider: session.user.provider,
        providerAccountId: session.user.providerAccountId,
        backendUrl,
        apiSecret,
    };
};

export async function GET(req: NextRequest) {
    const ctx = await getBackendContext();
    if (!ctx) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const res = await fetch(
            `${ctx.backendUrl}/api/preferences?provider=${ctx.provider}&provider_account_id=${ctx.providerAccountId}`,
            {
                headers: {
                    "x-internal-secret": ctx.apiSecret,
                },
            }
        );

        if (res.status === 404) {
            return NextResponse.json({ error: "Preferences not found" }, { status: 404 });
        }

        if (!res.ok) {
            return NextResponse.json({ error: "Backend error" }, { status: res.status });
        }

        const data = await res.json();
        return NextResponse.json(data);
    } catch (e) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    const ctx = await getBackendContext();
    if (!ctx) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const payload = {
            ...body,
            provider: ctx.provider,
            provider_account_id: ctx.providerAccountId,
        };

        const res = await fetch(`${ctx.backendUrl}/api/preferences`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "x-internal-secret": ctx.apiSecret,
            },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            return NextResponse.json({ error: "Backend error" }, { status: res.status });
        }

        const data = await res.json();
        return NextResponse.json(data);
    } catch (e) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

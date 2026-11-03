import { auth } from "@/auth";
import { NextRequest, NextResponse } from "next/server";
import { isValidIngredient } from "@/lib/ingredients";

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
    if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const res = await fetch(
            `${ctx.backendUrl}/api/pantry?provider=${ctx.provider}&provider_account_id=${ctx.providerAccountId}`, 
            {
                headers: { "x-internal-secret": ctx.apiSecret },
                cache: "no-store"
            }
        );
        if (!res.ok) {
            return NextResponse.json({ error: "Backend error" }, { status: res.status });
        }
        const data = await res.json();
        return NextResponse.json(data);
    } catch (e) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const ctx = await getBackendContext();
    if (!ctx) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const body = await req.json();
        
        if (!body.name || typeof body.name !== "string" || !isValidIngredient(body.name)) {
            return NextResponse.json(
                { error: `"${body?.name || ""}" is not a recognized ingredient. You can only add ingredients from the approved ingredients list.` },
                { status: 400 }
            );
        }

        const res = await fetch(
            `${ctx.backendUrl}/api/pantry?provider=${ctx.provider}&provider_account_id=${ctx.providerAccountId}`, 
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-internal-secret": ctx.apiSecret,
                },
                body: JSON.stringify(body)
            }
        );
        if (!res.ok) {
            return NextResponse.json({ error: "Backend error" }, { status: res.status });
        }
        const data = await res.json();
        return NextResponse.json(data);
    } catch (e) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

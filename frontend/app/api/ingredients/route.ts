import { NextRequest, NextResponse } from "next/server";
import { searchIngredients, isValidIngredient } from "@/lib/ingredients";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);

    // Check if validating a specific ingredient name
    const validateName = searchParams.get("validate");
    if (validateName !== null) {
        const valid = isValidIngredient(validateName);
        return NextResponse.json({
            valid,
            name: validateName.trim()
        });
    }

    // Otherwise, search
    const query = searchParams.get("q") || "";
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? Math.min(Math.max(parseInt(limitParam, 10) || 30, 1), 100) : 30;

    const { results, totalMatches } = searchIngredients(query, limit);

    return NextResponse.json({
        results,
        totalMatches,
        query
    });
}

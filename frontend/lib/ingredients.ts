import fs from "fs";
import path from "path";

export const POPULAR_PANTRY_INGREDIENTS = [
    "olive oil",
    "salt",
    "black pepper",
    "garlic",
    "onion",
    "butter",
    "eggs",
    "milk",
    "all-purpose flour",
    "granulated sugar",
    "brown sugar",
    "chicken breast",
    "rice",
    "lemon juice",
    "soy sauce",
    "tomatoes",
    "cheddar cheese",
    "parmesan cheese",
    "heavy cream",
    "baking powder",
    "vanilla extract",
    "carrots",
    "potatoes",
    "bell pepper",
    "pasta",
    "honey",
    "baking soda",
    "cinnamon",
    "oregano",
    "basil"
];

let cachedList: string[] | null = null;
let cachedSet: Set<string> | null = null;

function loadDataset(): { list: string[]; set: Set<string> } {
    if (cachedList && cachedSet) {
        return { list: cachedList, set: cachedSet };
    }

    const candidatePaths = [
        path.resolve(process.cwd(), "data/normalized_unique_ingredients.json"),
        path.resolve(process.cwd(), "../dataset/normalized_unique_ingredients.json"),
        path.resolve(process.cwd(), "dataset/normalized_unique_ingredients.json"),
        path.resolve(__dirname, "../../data/normalized_unique_ingredients.json"),
        path.resolve(__dirname, "../../../dataset/normalized_unique_ingredients.json")
    ];

    for (const p of candidatePaths) {
        try {
            if (fs.existsSync(p)) {
                const raw = fs.readFileSync(p, "utf-8");
                const parsed: string[] = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    cachedList = parsed;
                    cachedSet = new Set(parsed.map(s => s.toLowerCase().trim()));
                    return { list: cachedList, set: cachedSet };
                }
            }
        } catch (err) {
            console.error(`Failed to read ingredients file at ${p}:`, err);
        }
    }

    // Fallback to popular pantry items if dataset file not found
    console.warn("Using fallback popular ingredients list; dataset file not found.");
    cachedList = POPULAR_PANTRY_INGREDIENTS;
    cachedSet = new Set(POPULAR_PANTRY_INGREDIENTS.map(s => s.toLowerCase()));
    return { list: cachedList, set: cachedSet };
}

export function isValidIngredient(name: string): boolean {
    if (!name || typeof name !== "string") return false;
    const { set } = loadDataset();
    return set.has(name.toLowerCase().trim());
}

export function searchIngredients(
    query: string,
    limit: number = 30
): { results: string[]; totalMatches: number } {
    const { list } = loadDataset();
    const q = query.trim().toLowerCase();

    if (!q) {
        // Return popular items if no search term
        return {
            results: POPULAR_PANTRY_INGREDIENTS.slice(0, limit),
            totalMatches: POPULAR_PANTRY_INGREDIENTS.length
        };
    }

    const exact: string[] = [];
    const startsWith: string[] = [];
    const wordMatch: string[] = [];
    const contains: string[] = [];

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const wordRegex = new RegExp(`(^|\\s)${escaped}(\\s|$)`);

    for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (item === q) {
            exact.push(item);
        } else if (item.startsWith(q)) {
            startsWith.push(item);
        } else if (wordRegex.test(item)) {
            wordMatch.push(item);
        } else if (item.includes(q)) {
            contains.push(item);
        }
    }

    const totalMatches = exact.length + startsWith.length + wordMatch.length + contains.length;

    // Sort by length so shorter, cleaner ingredient names appear first
    const byLength = (a: string, b: string) => a.length - b.length || a.localeCompare(b);
    startsWith.sort(byLength);
    wordMatch.sort(byLength);
    contains.sort(byLength);

    const merged = [...exact, ...startsWith, ...wordMatch, ...contains].slice(0, limit);

    return {
        results: merged,
        totalMatches
    };
}

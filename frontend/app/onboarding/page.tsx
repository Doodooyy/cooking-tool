"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChefHat, Utensils, Timer, Flame, DollarSign, Ban, Coffee, Pizza, AlertTriangle, Loader2 } from "lucide-react";

export default function Onboarding() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    
    const diet = (formData.get("diet") as string) || "Omnivore";
    const skill_level = (formData.get("skill_level") as string) || "Beginner";
    const spice_level = parseInt((formData.get("spice_level") as string) || "3", 10);
    const max_cooking_time = parseInt((formData.get("max_cooking_time") as string) || "45", 10);
    const budget_per_meal = parseFloat((formData.get("budget_per_meal") as string) || "15.0");
    
    const splitAndTrim = (str: string | null) => str ? str.split(",").map(s => s.trim()).filter(Boolean) : [];
    const allergies = splitAndTrim(formData.get("allergies") as string);
    const cuisines = splitAndTrim(formData.get("cuisines") as string);
    const equipment = splitAndTrim(formData.get("equipment") as string);
    const disliked_ingredients = splitAndTrim(formData.get("disliked_ingredients") as string);

    const payload = {
        diet,
        allergies,
        cuisines,
        spice_level,
        skill_level,
        max_cooking_time,
        budget_per_meal,
        equipment,
        disliked_ingredients
    };

    try {
        const res = await fetch("/api/preferences", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error || "Failed to save preferences");
        }

        router.push("/dashboard");
        router.refresh();
    } catch (err: any) {
        setError(err.message || "An unexpected error occurred.");
        setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8 bg-surface-container-lowest p-8 rounded-2xl shadow-ambient border border-outline-variant/30">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-primary-container rounded-full flex items-center justify-center text-on-primary-container mb-4 shadow-sm">
            <ChefHat className="h-8 w-8" />
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">Let's personalize your kitchen.</h2>
          <p className="font-body-md text-on-surface-variant">Tell us how you like to cook so we can make better recommendations for you.</p>
        </div>

        {error && (
            <div className="bg-red-500/10 text-red-500 p-4 rounded-xl font-body-md border border-red-500/20 text-center">
                {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Skill Level */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
                <ChefHat className="w-4 h-4 text-primary" /> Cooking Skill
              </label>
              <select name="skill_level" required className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-3 px-4 font-body-md text-body-md rounded-xl text-on-surface">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            {/* Diet */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
                <Utensils className="w-4 h-4 text-primary" /> Diet
              </label>
              <select name="diet" required className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-3 px-4 font-body-md text-body-md rounded-xl text-on-surface">
                <option value="Omnivore">Omnivore</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Pescetarian">Pescetarian</option>
                <option value="Keto">Keto</option>
                <option value="Paleo">Paleo</option>
              </select>
            </div>

            {/* Max Cooking Time */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
                <Timer className="w-4 h-4 text-primary" /> Max Cooking Time (mins)
              </label>
              <input type="number" name="max_cooking_time" defaultValue="45" min="5" required className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-3 px-4 font-body-md text-body-md rounded-xl text-on-surface placeholder-on-surface-variant/70" />
            </div>

            {/* Budget Per Meal */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
                <DollarSign className="w-4 h-4 text-primary" /> Budget Per Meal ($)
              </label>
              <input type="number" name="budget_per_meal" defaultValue="15" step="0.5" min="0" required className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-3 px-4 font-body-md text-body-md rounded-xl text-on-surface placeholder-on-surface-variant/70" />
            </div>

            {/* Spice Level */}
            <div className="space-y-2 md:col-span-2">
              <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
                <Flame className="w-4 h-4 text-primary" /> Spice Tolerance (1-5)
              </label>
              <input type="range" name="spice_level" min="1" max="5" defaultValue="3" className="w-full accent-primary" />
              <div className="flex justify-between text-xs font-caption text-caption text-on-surface-variant px-1">
                <span>Mild</span>
                <span>Medium</span>
                <span>Extra Spicy</span>
              </div>
            </div>

            {/* Allergies */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
                <AlertTriangle className="w-4 h-4 text-primary" /> Allergies
              </label>
              <input type="text" name="allergies" placeholder="e.g. peanuts, shellfish" className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-3 px-4 font-body-md text-body-md rounded-xl text-on-surface placeholder-on-surface-variant/70" />
            </div>

            {/* Disliked Ingredients */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
                <Ban className="w-4 h-4 text-primary" /> Dislikes
              </label>
              <input type="text" name="disliked_ingredients" placeholder="e.g. cilantro, mushrooms" className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-3 px-4 font-body-md text-body-md rounded-xl text-on-surface placeholder-on-surface-variant/70" />
            </div>

            {/* Cuisines */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
                <Pizza className="w-4 h-4 text-primary" /> Favorite Cuisines
              </label>
              <input type="text" name="cuisines" placeholder="e.g. Italian, Mexican" className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-3 px-4 font-body-md text-body-md rounded-xl text-on-surface placeholder-on-surface-variant/70" />
            </div>

            {/* Equipment */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface">
                <Coffee className="w-4 h-4 text-primary" /> Equipment
              </label>
              <input type="text" name="equipment" placeholder="e.g. blender, air fryer" className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-3 px-4 font-body-md text-body-md rounded-xl text-on-surface placeholder-on-surface-variant/70" />
            </div>

          </div>

          <div className="pt-4">
            <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-primary text-on-primary py-4 px-6 font-label-md text-label-md flex justify-center items-center gap-sm hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-ambient btn-press rounded-xl h-[56px] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                  <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Saving preferences...
                  </>
              ) : (
                  "Save Preferences & Start Cooking"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChefHat, Utensils, Timer, Flame, DollarSign, Ban, Coffee, Pizza, AlertTriangle, Loader2, ArrowRight, ArrowLeft } from "lucide-react";

const STEPS = [
  { id: "skill_level", title: "Cooking Skill", description: "How experienced are you in the kitchen?", icon: ChefHat },
  { id: "diet", title: "Dietary Preference", description: "Do you follow any specific diet?", icon: Utensils },
  { id: "max_cooking_time", title: "Cooking Time", description: "What's the maximum time you want to spend cooking per meal?", icon: Timer },
  { id: "budget_per_meal", title: "Budget", description: "What's your target budget per meal in dollars?", icon: DollarSign },
  { id: "spice_level", title: "Spice Tolerance", description: "How much heat can you handle?", icon: Flame },
  { id: "allergies", title: "Allergies", description: "Any allergies we should know about?", icon: AlertTriangle },
  { id: "disliked_ingredients", title: "Dislikes", description: "Any ingredients you absolutely hate?", icon: Ban },
  { id: "cuisines", title: "Favorite Cuisines", description: "What types of food do you love?", icon: Pizza },
  { id: "equipment", title: "Equipment", description: "What appliances do you have access to?", icon: Coffee },
];

export default function Onboarding() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    skill_level: "Beginner",
    diet: "Omnivore",
    max_cooking_time: "45",
    budget_per_meal: "15",
    spice_level: "3",
    allergies: "",
    disliked_ingredients: "",
    cuisines: "",
    equipment: ""
  });

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError("");

    const splitAndTrim = (str: string) => str ? str.split(",").map(s => s.trim()).filter(Boolean) : [];

    const payload = {
      diet: formData.diet,
      skill_level: formData.skill_level,
      spice_level: parseInt(formData.spice_level, 10),
      max_cooking_time: parseInt(formData.max_cooking_time, 10),
      budget_per_meal: parseFloat(formData.budget_per_meal),
      allergies: splitAndTrim(formData.allergies),
      cuisines: splitAndTrim(formData.cuisines),
      equipment: splitAndTrim(formData.equipment),
      disliked_ingredients: splitAndTrim(formData.disliked_ingredients)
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

  const renderInput = () => {
    const stepId = STEPS[currentStep].id;

    switch (stepId) {
      case "skill_level":
        return (
          <div className="flex flex-col gap-3">
            {["Beginner", "Intermediate", "Advanced"].map(level => (
              <button
                key={level}
                onClick={() => handleChange("skill_level", level)}
                className={`p-4 rounded-xl text-left border transition-all ${formData.skill_level === level ? 'bg-primary/10 border-primary text-primary' : 'bg-surface-container-highest border-outline-variant/50 text-on-surface hover:border-primary/50'}`}
              >
                <div className="font-label-lg font-medium">{level}</div>
              </button>
            ))}
          </div>
        );
      case "diet":
        return (
          <div className="flex flex-col gap-3">
            {["Omnivore", "Vegetarian", "Vegan", "Pescetarian", "Keto", "Paleo"].map(diet => (
              <button
                key={diet}
                onClick={() => handleChange("diet", diet)}
                className={`p-4 rounded-xl text-left border transition-all ${formData.diet === diet ? 'bg-primary/10 border-primary text-primary' : 'bg-surface-container-highest border-outline-variant/50 text-on-surface hover:border-primary/50'}`}
              >
                <div className="font-label-lg font-medium">{diet}</div>
              </button>
            ))}
          </div>
        );
      case "max_cooking_time":
        return (
          <input
            type="number"
            value={formData.max_cooking_time}
            onChange={(e) => handleChange("max_cooking_time", e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleNext()}
            min="5"
            className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-4 px-5 font-body-lg text-body-lg rounded-xl text-on-surface"
            autoFocus
          />
        );
      case "budget_per_meal":
        return (
          <input
            type="number"
            value={formData.budget_per_meal}
            onChange={(e) => handleChange("budget_per_meal", e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleNext()}
            step="0.5" min="0"
            className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-4 px-5 font-body-lg text-body-lg rounded-xl text-on-surface"
            autoFocus
          />
        );
      case "spice_level":
        return (
          <div className="pt-8 pb-4 px-2">
            <input
              type="range"
              value={formData.spice_level}
              onChange={(e) => handleChange("spice_level", e.target.value)}
              min="1" max="5"
              className="w-full accent-primary h-2"
            />
            <div className="flex justify-between text-sm font-medium text-on-surface-variant mt-4">
              <span>Mild</span>
              <span>Medium</span>
              <span>Extra Spicy</span>
            </div>
          </div>
        );
      case "allergies":
        return (
          <input
            type="text"
            value={formData.allergies}
            onChange={(e) => handleChange("allergies", e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleNext()}
            placeholder="e.g. peanuts, shellfish (comma separated)"
            className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-4 px-5 font-body-lg text-body-lg rounded-xl text-on-surface placeholder-on-surface-variant/70"
            autoFocus
          />
        );
      case "disliked_ingredients":
        return (
          <input
            type="text"
            value={formData.disliked_ingredients}
            onChange={(e) => handleChange("disliked_ingredients", e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleNext()}
            placeholder="e.g. cilantro, mushrooms (comma separated)"
            className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-4 px-5 font-body-lg text-body-lg rounded-xl text-on-surface placeholder-on-surface-variant/70"
            autoFocus
          />
        );
      case "cuisines":
        return (
          <input
            type="text"
            value={formData.cuisines}
            onChange={(e) => handleChange("cuisines", e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleNext()}
            placeholder="e.g. Italian, Mexican (comma separated)"
            className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-4 px-5 font-body-lg text-body-lg rounded-xl text-on-surface placeholder-on-surface-variant/70"
            autoFocus
          />
        );
      case "equipment":
        return (
          <input
            type="text"
            value={formData.equipment}
            onChange={(e) => handleChange("equipment", e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (currentStep === STEPS.length - 1 ? handleSubmit() : handleNext())}
            placeholder="e.g. blender, air fryer (comma separated)"
            className="w-full bg-surface-container-highest border-outline-variant/50 focus:border-secondary focus:ring-secondary py-4 px-5 font-body-lg text-body-lg rounded-xl text-on-surface placeholder-on-surface-variant/70"
            autoFocus
          />
        );
    }
  };

  const step = STEPS[currentStep];
  const Icon = step.icon;
  const isLastStep = currentStep === STEPS.length - 1;

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full">
        {/* Progress Bar */}
        <div className="w-full bg-surface-variant rounded-full h-1.5 mb-8 overflow-hidden">
          <div
            className="bg-primary h-1.5 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        <div className="bg-surface-container-lowest p-8 sm:p-10 rounded-3xl shadow-ambient border border-outline-variant/30 min-h-[400px] flex flex-col relative overflow-hidden">

          <div className="flex-1 transition-opacity duration-300 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-12 w-12 bg-primary-container rounded-2xl flex items-center justify-center text-on-primary-container shadow-sm">
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="font-headline-md text-2xl font-semibold text-on-surface">{step.title}</h2>
            </div>

            <p className="font-body-lg text-on-surface-variant mb-8">{step.description}</p>

            {error && (
              <div className="bg-red-500/10 text-red-500 p-4 rounded-xl font-body-md border border-red-500/20 mb-6">
                {error}
              </div>
            )}

            <div className="mb-8">
              {renderInput()}
            </div>
          </div>

          <div className="flex justify-between items-center mt-auto pt-4 border-t border-outline-variant/30">
            <button
              onClick={handleBack}
              disabled={currentStep === 0 || isSubmitting}
              className="flex items-center gap-2 px-4 py-2 font-label-md text-on-surface-variant hover:text-on-surface disabled:opacity-0 transition-opacity"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            {isLastStep ? (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-primary text-on-primary py-3 px-6 rounded-xl font-label-md flex items-center gap-2 hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChefHat className="w-4 h-4" />}
                {isSubmitting ? "Saving..." : "Start Cooking"}
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="bg-primary text-on-primary py-3 px-6 rounded-xl font-label-md flex items-center gap-2 hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

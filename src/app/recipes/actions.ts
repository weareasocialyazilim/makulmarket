"use server";
import { generateRecipe } from "@/ai/flows/ai-recipe-generator";
import type { GenerateRecipeInput, GenerateRecipeOutput } from "@/ai/flows/ai-recipe-generator";

export async function generateRecipeAction(input: GenerateRecipeInput): Promise<GenerateRecipeOutput> {
  try {
    const recipe = await generateRecipe(input);
    return recipe;
  } catch (error) {
    console.error("Error generating recipe:", error);
    throw new Error("Failed to generate recipe.");
  }
}

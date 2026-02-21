"use server";

import { generateRecipe } from "@/ai/flows/ai-recipe-generator";
import type { GenerateRecipeInput } from "@/ai/flows/ai-recipe-generator";
import type { Recipe } from "@/lib/types";

export async function generateRecipeAction(input: GenerateRecipeInput): Promise<Recipe> {
  try {
    const aiResult = await generateRecipe(input);

    // The AI might return an image URL, we need to map it back to our ID system.
    // Or we just use the URL it provides, assuming it's valid.
    // For this app, let's use the image from a key ingredient.
    const keyIngredientImageId = aiResult.ingredients.length > 0 ? aiResult.ingredients[0].productId : 'p1';

    const finalRecipe: Recipe = {
      ...aiResult,
      image: keyIngredientImageId, // Use product ID for image lookup
    };
    
    return finalRecipe;
  } catch (error) {
    console.error("Error generating recipe:", error);
    throw new Error("Yapay zeka ile tarif oluşturulurken bir hata oluştu.");
  }
}

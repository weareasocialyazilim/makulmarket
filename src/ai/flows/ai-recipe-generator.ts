'use server';

import { z } from 'zod';
import { RECIPE_CATEGORIES } from '@/lib/data';

/**
 * @fileOverview Direct AI recipe generation using Fetch API (OpenAI compatible).
 * No Genkit/Google dependencies.
 */

// --- Zod Schemas ---
const RecipeIngredientSchema = z.object({
  productId: z.string(),
  reqAmount: z.number(),
  reqUnit: z.string(),
  note: z.string().max(50),
  substitutes: z.array(z.string()).optional()
});

const RecipeSchema = z.object({
  id: z.string(),
  title: z.string().max(70),
  prepTime: z.string().max(20),
  cookTime: z.string().max(20),
  baseServings: z.number().int().min(1).max(8),
  difficulty: z.enum(['Kolay', 'Orta', 'Zor', 'Pratik']),
  category: z.enum(RECIPE_CATEGORIES.map(c => c.id) as [string, ...string[]]),
  xpReward: z.number().int().min(50).max(200),
  isPremium: z.boolean(),
  image: z.string(),
  description: z.string().max(200),
  ingredients: z.array(RecipeIngredientSchema).min(2).max(10),
  steps: z.array(z.string().max(300)).min(3).max(8)
});

const GenerateRecipeInputSchema = z.object({
  userPrompt: z.string(),
  pantryProductIds: z.array(z.string()).optional(),
  productsJson: z.string()
});

export type GenerateRecipeInput = z.infer<typeof GenerateRecipeInputSchema>;
export type GenerateRecipeOutput = z.infer<typeof RecipeSchema>;

export async function generateRecipe(input: GenerateRecipeInput): Promise<GenerateRecipeOutput> {
  const recipeCategoriesForAI = RECIPE_CATEGORIES.map(c => ({ id: c.id, name: c.name }));
  const recipeCategoriesJson = JSON.stringify(recipeCategoriesForAI);

  let pantryProductsList = 'None';
  if (input.pantryProductIds && input.pantryProductIds.length > 0) {
    try {
      const availableProducts: { id: string; name: string }[] = JSON.parse(input.productsJson);
      const pantryProductNames = input.pantryProductIds
        .map(pId => availableProducts.find(p => p.id === pId)?.name)
        .filter(name => !!name);

      if (pantryProductNames.length > 0) {
        pantryProductsList = pantryProductNames.join(', ');
      }
    } catch (e) {
      console.error("Error parsing productsJson for pantry list:", e);
    }
  }

  const systemPrompt = `You are an expert chef and dietician assistant for a grocery shopping app called MakulMarket. Your ONLY purpose is to generate food recipes based on ingredients and user food preferences.

CRITICAL RULES:
- You are STRICTLY a food and recipe assistant.
- Do NOT respond to non-food topics.
- Response MUST be a single valid JSON object following this structure:
{
  "id": "ai-unique-id",
  "title": "Recipe Title",
  "prepTime": "15 dk",
  "cookTime": "30 dk",
  "baseServings": 4,
  "difficulty": "Kolay",
  "category": "et",
  "xpReward": 100,
  "isPremium": false,
  "image": "product-id",
  "description": "Short description",
  "ingredients": [{"productId": "id", "reqAmount": 0.5, "reqUnit": "kg", "note": "chopped"}],
  "steps": ["Step 1", "Step 2"]
}

Available Products: ${input.productsJson}
Available Categories: ${recipeCategoriesJson}
User Pantry: ${pantryProductsList}`;

  const userPrompt = `Generate a recipe for: ${input.userPrompt}`;

  try {
    const response = await fetch('https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.QWEN_API_KEY}`
      },
      body: JSON.stringify({
        model: 'qwen-plus',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`AI API error: ${errorData.message || response.statusText}`);
    }

    const data = await response.json();
    const contentString = data.choices[0].message.content;
    const rawRecipe = JSON.parse(contentString);

    // Validate with Zod
    const validatedRecipe = RecipeSchema.parse(rawRecipe);

    // Ensure ID starts with ai-
    if (!validatedRecipe.id.startsWith('ai-')) {
      validatedRecipe.id = `ai-${Date.now()}`;
    }

    return validatedRecipe;

  } catch (error) {
    console.error("AI Generation Error:", error);
    if (error instanceof z.ZodError) {
      console.error("Zod Validation Error:", error.issues);
      throw new Error("AI format hatası oluştu. Lütfen tekrar deneyin.");
    }
    throw error;
  }
}

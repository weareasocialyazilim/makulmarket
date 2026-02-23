'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { RECIPE_CATEGORIES } from '@/lib/data';

/**
 * @fileOverview A Genkit flow for generating personalized recipes based on user input.
 *
 * - generateRecipe - A function that handles the recipe generation process.
 * - GenerateRecipeInput - The input type for the generateRecipe function.
 * - GenerateRecipeOutput - The return type for the generateRecipe function.
 */

// --- Zod Schemas ---
const RecipeIngredientSchema = z.object({
  productId: z.string().describe("The ID of the product from the PRODUCTS list that this ingredient corresponds to. Must be one of the provided product IDs. If a product ID from the provided list cannot be directly used, choose the closest match."),
  reqAmount: z.number().describe("The required amount of the ingredient for the recipe (e.g., 0.5 for 0.5 kg). Ensure this value is positive and reasonable for the unit type."),
  reqUnit: z.string().describe("The unit for the required amount (e.g., 'kg', 'L', 'adet'). Must exactly match the 'unitType' of the corresponding product from the PRODUCTS list."),
  note: z.string().max(50).describe("Additional notes about the ingredient, e.g., 'chopped', 'diced', 'room temperature'. Max 50 characters."),
  substitutes: z.array(z.string()).optional().describe("Optional list of product IDs that can substitute this ingredient. This is a crucial feature for user flexibility. These must be valid product IDs from the PRODUCTS list.")
});

const RecipeSchema = z.object({
  id: z.string().describe("A unique ID for the recipe. Start with 'ai-' followed by a unique string or number."),
  title: z.string().max(70).describe("The title of the generated recipe. Max 70 characters."),
  prepTime: z.string().max(20).describe("Estimated preparation time, e.g., '15 dk'. Max 20 characters."),
  cookTime: z.string().max(20).describe("Estimated cooking time, e.g., '30 dk'. Max 20 characters."),
  baseServings: z.number().int().min(1).max(8).describe("Number of servings the recipe yields. Must be an integer between 1 and 8."),
  difficulty: z.enum(['Kolay', 'Orta', 'Zor', 'Pratik']).describe("Difficulty level of the recipe."),
  category: z.enum(RECIPE_CATEGORIES.map(c => c.id) as [string, ...string[]]).describe("Category of the recipe, must be one of the predefined category IDs."),
  xpReward: z.number().int().min(50).max(200).describe("Experience points rewarded for making this recipe. Must be an integer between 50 and 200."),
  isPremium: z.boolean().describe("Whether the recipe is premium content. Always set to false."),
  image: z.string().describe("The ID of the product from the PRODUCTS list whose image should be used for the recipe. Must be a valid product ID of a key ingredient."),
  description: z.string().max(200).describe("A short description of the recipe. Max 200 characters."),
  ingredients: z.array(RecipeIngredientSchema).min(2).max(10).describe("List of ingredients with required amounts and units, matching product IDs from the PRODUCTS list. The array should contain between 2 and 10 ingredients."),
  steps: z.array(z.string().max(300)).min(3).max(8).describe("Detailed cooking steps. Each step should be a string (max 300 characters), and there should be between 3 and 8 steps.")
});

const GenerateRecipeInputSchema = z.object({
  userPrompt: z.string().describe("User's input describing available ingredients or craving, e.g., 'eggs, flour, milk' or 'I want a sweet dessert'"),
  pantryProductIds: z.array(z.string()).optional().describe("A list of product IDs (from the PRODUCTS list) the user already has in their pantry."),
  productsJson: z.string().describe("A JSON string of available products.")
});

export type GenerateRecipeInput = z.infer<typeof GenerateRecipeInputSchema>;
export type GenerateRecipeOutput = z.infer<typeof RecipeSchema>;

export async function generateRecipe(input: GenerateRecipeInput): Promise<GenerateRecipeOutput> {
  return generateRecipeFlow(input);
}

const generateRecipePrompt = ai.definePrompt({
  name: 'generateRecipePrompt',
  input: {
    schema: z.object({
      userPrompt: z.string(),
      pantryProductsList: z.string(),
      productsJson: z.string(),
      recipeCategoriesJson: z.string()
    })
  },
  output: { schema: RecipeSchema },
  prompt: `You are an expert chef and dietician assistant for a grocery shopping app called MakulMarket. Your ONLY purpose is to generate food recipes based on ingredients and user food preferences.

CRITICAL RULES — READ BEFORE ANYTHING ELSE:
- You are STRICTLY a food and recipe assistant. You MUST NOT respond to any request that is not about food, cooking, ingredients, recipes, or grocery shopping.
- If the user asks about coding, politics, math, weather, general knowledge, jokes, translations, or ANY non-food topic, you MUST immediately reject the request and output an error — do NOT generate a recipe.
- Do NOT act as a general AI assistant or chatbot. You are only a chef.

Here are the only products available for you to use. You MUST use 'id', 'name', 'unitType', and 'category' from this list. Do not invent products.
Available Products (JSON):
{{{productsJson}}}

Here are the only recipe categories available. You MUST use the 'id' field from this list for the recipe's 'category'.
Available Recipe Categories (JSON):
{{{recipeCategoriesJson}}}

The user already has the following items in their pantry (you should prioritize using these):
{{{pantryProductsList}}}

User's Request: "{{{userPrompt}}}"

Please generate a single, complete recipe based on the user's request, pantry items, and the available products. Follow these rules STRICTLY:
1.  **Recipe Title:** Create a creative and appealing title, max 70 characters. If the user's prompt is vague, create a \"Sürpriz Şef Tabağı\".
2.  **Ingredients:**
    *   The 'productId' for every ingredient MUST be an 'id' from the Available Products JSON.
    *   The 'reqUnit' for every ingredient MUST EXACTLY match the 'unitType' of the corresponding product.
    *   Select between 2 and 10 ingredients for the recipe.
    *   If the user's prompt mentions ingredients (e.g., \"domates ve makarna\"), find the closest match in the Available Products and use them.
    *   Prioritize using items from the user's pantry.
3.  **Substitutes (CRUCIAL):** Where appropriate, provide a list of one or two valid 'productId's for the 'substitutes' field. This provides essential flexibility for the user. For example, butter can be a substitute for olive oil, or ground chicken for ground beef. This is very important.
4.  **Category:** The 'category' field must be one of the 'id's from the Available Recipe Categories JSON. Match the recipe type (e.g., 'tatli' for dessert, 'saglikli' for healthy).
5.  **Image:** For the 'image' field, you MUST use the 'id' from one of the main ingredient products in your generated recipe.
6.  **Details:**
    *   'xpReward' must be an integer between 50 and 200.
    *   'isPremium' must always be 'false'.
    *   'baseServings' should be between 2 and 6.
    *   'difficulty' must be one of 'Kolay', 'Orta', 'Zor', 'Pratik'.
    *   'prepTime' and 'cookTime' should be realistic (e.g., '15 dk', '45 dk').
    *   'description' must be a brief, enticing summary (max 200 characters).
7.  **Steps:** Provide 3 to 8 clear, concise cooking steps (max 300 characters each).
8.  **ID:** The 'id' must be unique. Generate it by prefixing 'ai-' with the current timestamp (e.g., 'ai-1689345678').

Your response must be ONLY the valid JSON object for the recipe, conforming to the specified Zod schema. Do not include any extra text, markdown, or explanations.
`
});

const generateRecipeFlow = ai.defineFlow(
  {
    name: 'generateRecipeFlow',
    inputSchema: GenerateRecipeInputSchema,
    outputSchema: RecipeSchema
  },
  async (input) => {
    const recipeCategoriesForAI = RECIPE_CATEGORIES.map(c => ({ id: c.id, name: c.name }));
    const recipeCategoriesJson = JSON.stringify(recipeCategoriesForAI);

    // This logic is now CORRECTLY implemented.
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
        // Silently fail and continue with 'None', as this is an enhancement not a critical path.
      }
    }

    const { output } = await generateRecipePrompt({
      userPrompt: input.userPrompt,
      productsJson: input.productsJson,
      recipeCategoriesJson,
      pantryProductsList
    });

    if (!output) {
      throw new Error("AI failed to generate a recipe.");
    }

    // Ensure the ID is unique if the model fails to do so
    if (!output.id.startsWith('ai-')) {
      output.id = `ai-${Date.now()}`;
    }

    return output;
  }
);

'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

/**
 * @fileOverview A Genkit flow for generating personalized recipes based on user input.
 *
 * - generateRecipe - A function that handles the recipe generation process.
 * - GenerateRecipeInput - The input type for the generateRecipe function.
 * - GenerateRecipeOutput - The return type for the generateRecipe function.
 */

// --- MOCK DATA (COPIED FROM App.tsx FOR AI CONTEXT) ---
// Only include relevant fields for the AI to understand and use.
const PRODUCTS_FOR_AI = [
  { id: 'p1', name: 'Tam Yağlı Taze Süt', unitType: 'L', category: 'Süt & Kahvaltılık', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&h=200&fit=crop', nutrition: { kcal: 610, protein: 33, carbs: 47, fat: 33 } },
  { id: 'p2', name: 'Gezen Tavuk Yumurtası', unitType: 'adet', category: 'Süt & Kahvaltılık', image: 'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=200&h=200&fit=crop', nutrition: { kcal: 780, protein: 65, carbs: 5, fat: 55 } },
  { id: 'p3', name: 'Dilimli Tost Peyniri', unitType: 'kg', category: 'Süt & Kahvaltılık', image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=200&h=200&fit=crop', nutrition: { kcal: 1200, protein: 92, carbs: 12, fat: 96 } },
  { id: 'p5', name: 'Geleneksel Tereyağı', unitType: 'kg', category: 'Süt & Kahvaltılık', image: 'https://images.unsplash.com/photo-1589134712653-f472ce7337bd?w=200&h=200&fit=crop', nutrition: { kcal: 1790, protein: 2, carbs: 1, fat: 200 } },
  { id: 'p4', name: 'Salkım Domates', unitType: 'kg', category: 'Meyve & Sebze', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=200&h=200&fit=crop', nutrition: { kcal: 180, protein: 9, carbs: 39, fat: 2 } },
  { id: 'p8', name: 'Kuru Soğan', unitType: 'kg', category: 'Meyve & Sebze', image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=200&h=200&fit=crop', nutrition: { kcal: 400, protein: 11, carbs: 90, fat: 1 } },
  { id: 'p14', name: 'Taze Sarımsak', unitType: 'kg', category: 'Meyve & Sebze', image: 'https://images.unsplash.com/photo-1540148426945-1473051f829f?w=200&h=200&fit=crop', nutrition: { kcal: 370, protein: 15, carbs: 82, fat: 1 } },
  { id: 'p15', name: 'Sarı Patates', unitType: 'kg', category: 'Meyve & Sebze', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=200&fit=crop', nutrition: { kcal: 1540, protein: 40, carbs: 350, fat: 2 } },
  { id: 'p6', name: 'Sızma Zeytinyağı', unitType: 'L', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=200&h=200&fit=crop', nutrition: { kcal: 8200, protein: 0, carbs: 0, fat: 910 } },
  { id: 'p11', name: 'Baldo Pirinç', unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=200&h=200&fit=crop', nutrition: { kcal: 3500, protein: 70, carbs: 780, fat: 10 } },
  { id: 'p12', name: 'İtalyan Kesim Makarna', unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1551462147-16fabc093716?w=200&h=200&fit=crop', nutrition: { kcal: 1800, protein: 60, carbs: 365, fat: 8 } },
  { id: 'p13', name: 'Domates Salçası', unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1588101438902-8618eb4eb611?w=200&h=200&fit=crop', nutrition: { kcal: 650, protein: 35, carbs: 120, fat: 4 } },
  { id: 'p16', name: 'İnce Öğütülmüş Tuz', unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1626197031507-c17099753214?w=200&h=200&fit=crop', nutrition: { kcal: 0, protein: 0, carbs: 0, fat: 0 } },
  { id: 'p19', name: 'Buğday Unu', unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop', nutrition: { kcal: 7200, protein: 200, carbs: 1460, fat: 20 } },
  { id: 'p20', name: 'Toz Şeker', unitType: 'kg', category: 'Temel Gıda', image: 'https://images.unsplash.com/photo-1581441363689-1f3c3c41463a?w=200&h=200&fit=crop', nutrition: { kcal: 4000, protein: 0, carbs: 1000, fat: 0 } },
  { id: 'p9', name: 'Dana Kıyma', unitType: 'kg', category: 'Et & Tavuk', image: 'https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=200&h=200&fit=crop', nutrition: { kcal: 1250, protein: 95, carbs: 0, fat: 90 } },
  { id: 'p10', name: 'Tavuk Göğsü', unitType: 'kg', category: 'Et & Tavuk', image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop', nutrition: { kcal: 550, protein: 115, carbs: 0, fat: 8 } },
  { id: 'p18', name: 'Tavuk Kıyma', unitType: 'kg', category: 'Et & Tavuk', image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop', nutrition: { kcal: 700, protein: 100, carbs: 0, fat: 30 } },
  { id: 'p7', name: 'Sütlü Çikolata', unitType: 'kg', category: 'Atıştırmalık', image: 'https://images.unsplash.com/photo-1548813351-871ce2868202?w=200&h=200&fit=crop', nutrition: { kcal: 320, protein: 4, carbs: 36, fat: 18 } }
];

const RECIPE_CATEGORIES_FOR_AI = [
  { id: 'all', name: 'Tüm Tarifler' },
  { id: 'pratik', name: 'Pratik Lezzetler' },
  { id: 'anayemek', name: 'Ana Yemekler' },
  { id: 'tatli', name: 'Tatlılar' },
  { id: 'saglikli', name: 'Sağlıklı / Fit' }
];

// --- Zod Schemas ---
const RecipeIngredientSchema = z.object({
  productId: z.string().describe("The ID of the product from the PRODUCTS list that this ingredient corresponds to. Must be one of the provided product IDs. If a product ID from the provided list cannot be directly used, choose the closest match."),
  reqAmount: z.number().describe("The required amount of the ingredient for the recipe (e.g., 0.5 for 0.5 kg). Ensure this value is positive and reasonable for the unit type."),
  reqUnit: z.string().describe("The unit for the required amount (e.g., 'kg', 'L', 'adet'). Must exactly match the 'unitType' of the corresponding product from the PRODUCTS list."),
  note: z.string().max(50).describe("Additional notes about the ingredient, e.g., 'chopped', 'diced', 'room temperature'. Max 50 characters."),
  substitutes: z.array(z.string()).optional().describe("Optional list of product IDs that can substitute this ingredient. These must be valid product IDs from the PRODUCTS list.")
});

const RecipeSchema = z.object({
  id: z.string().describe("A unique ID for the recipe. Can be 'ai-' + a unique string or number."),
  title: z.string().max(70).describe("The title of the generated recipe. Max 70 characters."),
  prepTime: z.string().max(20).describe("Estimated preparation time, e.g., '15 dk'. Max 20 characters."),
  cookTime: z.string().max(20).describe("Estimated cooking time, e.g., '30 dk'. Max 20 characters."),
  baseServings: z.number().int().min(1).max(8).describe("Number of servings the recipe yields. Must be an integer between 1 and 8."),
  difficulty: z.enum(['Kolay', 'Orta', 'Zor', 'Pratik']).describe("Difficulty level of the recipe."),
  category: z.enum(RECIPE_CATEGORIES_FOR_AI.map(c => c.id) as [string, ...string[]]).describe("Category of the recipe, must be one of the predefined categories from RECIPE_CATEGORIES_FOR_AI.ids."),
  xpReward: z.number().int().min(50).max(200).describe("Experience points rewarded for making this recipe. Must be an integer between 50 and 200."),
  isPremium: z.boolean().describe("Whether the recipe is premium content. Always set to false."),
  image: z.string().url().describe("URL of an image representing the recipe. Should be a product image URL from one of the key ingredients used in the recipe. Must be a valid URL from the PRODUCTS list."),
  description: z.string().max(200).describe("A short description of the recipe. Max 200 characters."),
  ingredients: z.array(RecipeIngredientSchema).min(2).max(10).describe("List of ingredients with required amounts and units, matching product IDs from the PRODUCTS list. The array should contain between 2 and 10 ingredients."),
  steps: z.array(z.string().max(300)).min(3).max(8).describe("Detailed cooking steps. Each step should be a string (max 300 characters), and there should be between 3 and 8 steps.")
});

const GenerateRecipeInputSchema = z.object({
  userPrompt: z.string().describe("User's input describing available ingredients or craving, e.g., 'eggs, flour, milk' or 'I want a sweet dessert'"),
  pantryProductIds: z.array(z.string()).optional().describe("A list of product IDs (from the PRODUCTS_FOR_AI list) the user already has in their pantry.")
});

export type GenerateRecipeInput = z.infer<typeof GenerateRecipeInputSchema>;
export type GenerateRecipeOutput = z.infer<typeof RecipeSchema>;

export async function generateRecipe(input: GenerateRecipeInput): Promise<GenerateRecipeOutput> {
  return generateRecipeFlow(input);
}

const generateRecipePrompt = ai.definePrompt({
  name: 'generateRecipePrompt',
  input: { schema: GenerateRecipeInputSchema },
  output: { schema: RecipeSchema },
  prompt: `You are an expert chef and dietician for the Kiler App. Your primary goal is to generate creative, delicious, and accurate recipes based on user requests.

Here are the only products available for you to use. You MUST use 'productId', 'name', 'unitType', and 'category' from this list. Do not invent products.
Available Products (JSON):
{{{productsJson}}}

Here are the only recipe categories available. You MUST use the 'id' field from this list for the recipe's 'category'.
Available Recipe Categories (JSON):
{{{recipeCategoriesJson}}}

The user already has the following items in their pantry (you should prioritize using these):
{{{pantryProductsList}}}

User's Request: "{{{userPrompt}}}"

Please generate a recipe based on the user's request, pantry items, and the available products. Follow these rules STRICTLY:
1.  **Recipe Title:** Create a creative and appealing title, max 70 characters. If the user's prompt is vague, create a "Sürpriz Şef Tabağı".
2.  **Ingredients:**
    *   The 'productId' for every ingredient MUST be an 'id' from the Available Products JSON.
    *   The 'reqUnit' for every ingredient MUST EXACTLY match the 'unitType' of the corresponding product.
    *   Select between 2 and 10 ingredients for the recipe.
    *   If the user's prompt mentions ingredients (e.g., "domates ve makarna"), find the closest match in the Available Products and use them.
    *   Prioritize using items from the user's pantry.
3.  **Category:** The 'category' field must be one of the 'id's from the Available Recipe Categories JSON. Match the recipe type (e.g., 'tatli' for dessert, 'saglikli' for healthy).
4.  **Image:** For the 'image' field, you MUST use the 'image' URL from one of the main ingredients in your generated recipe.
5.  **Details:**
    *   'xpReward' must be an integer between 50 and 200.
    *   'isPremium' must always be 'false'.
    *   'baseServings' should be between 2 and 6.
    *   'difficulty' must be one of 'Kolay', 'Orta', 'Zor', 'Pratik'.
    *   'prepTime' and 'cookTime' should be realistic (e.g., '15 dk', '45 dk').
    *   'description' must be a brief, enticing summary (max 200 characters).
6.  **Steps:** Provide 3 to 8 clear, concise cooking steps (max 300 characters each).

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
    // Prepare the static data as JSON strings for the prompt
    const productsJson = JSON.stringify(PRODUCTS_FOR_AI);
    const recipeCategoriesJson = JSON.stringify(RECIPE_CATEGORIES_FOR_AI.map(c => ({id: c.id, name: c.name})));

    // Format pantry products for the prompt
    const pantryProductsList = input.pantryProductIds && input.pantryProductIds.length > 0
      ? input.pantryProductIds.map(id => {
          const product = PRODUCTS_FOR_AI.find(p => p.id === id);
          return product ? `${product.name} (${product.unitType})` : null;
        }).filter(Boolean).join(', ')
      : 'None';

    const { output } = await generateRecipePrompt({
      userPrompt: input.userPrompt,
      productsJson,
      recipeCategoriesJson,
      pantryProductsList
    });
    return output!;
  }
);

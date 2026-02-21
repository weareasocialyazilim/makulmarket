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
  prompt: `You are an expert chef and dietician for the Kiler App. Your task is to generate a personalized recipe based on the user's available ingredients or craving.\n\nHere are the available products you can use in the recipe. You MUST use 'productId', 'name', 'unitType', and 'category' from this list to create valid ingredients for the recipe. Also, use the 'image' field for the recipe image.\nAvailable Products (JSON):\n{{{productsJson}}}\n\nHere are the available recipe categories. You MUST choose one of these categories for the recipe 'category' field. Use only the 'id' field for the category.\nAvailable Recipe Categories (JSON):\n{{{recipeCategoriesJson}}}\n\nThe user has the following items in their pantry (these should ideally be used in the recipe, or the AI should assume the user doesn't need to buy them):\n{{{pantryProductsList}}}\n\nUser's Request/Cravings: {{{userPrompt}}}\n\nBased on the user's request and available products/categories, generate a recipe.\n- Ensure all ingredient 'productId' values exactly match an 'id' from the Available Products. If a direct match isn't available for a conceptual ingredient (e.g., "chicken"), choose the closest product (e.g., "Tavuk Göğsü").\n- Ensure all ingredient 'reqUnit' values exactly match the 'unitType' of the corresponding product.\n- Ensure the recipe 'category' matches one of the 'id' fields from the Available Recipe Categories.\n- For the recipe 'image', use the 'image' URL from one of the key products used in the recipe that matches a product ID in your ingredients list.\n- Make the 'xpReward' between 50 and 200.\n- 'isPremium' should always be false.\n- Keep the 'baseServings' between 2 and 6.\n- Create a realistic 'prepTime' and 'cookTime' (e.g., '20 dk', '45 dk').\n- Provide a brief 'description' (max 200 characters).\n- Generate clear and concise 'steps' (each step max 300 characters, between 3 and 8 steps).\n- For 'difficulty', choose from 'Kolay', 'Orta', 'Zor', 'Pratik'.\n- If the user specifies ingredients they have, try to incorporate them into the recipe.\n- If the user specifies a craving (e.g., "sweet dessert"), try to match that.\n- If no specific products are mentioned in the prompt but the user has `pantryProductIds`, try to use those products.\n- If the user's prompt is vague or no existing products are given, generate a creative "Sürpriz Şef Tabağı" using random but sensible products from the list.\n- All productIds, reqUnits and categories in the output MUST STRICTLY conform to the provided Available Products and Available Recipe Categories lists.\n\nRespond ONLY with the JSON object for the Recipe. Do NOT include any other text or formatting outside the JSON.\n`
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
# Makul Market - Proje Arşivi

Anlaşıldı. `git push` komutunu doğrudan çalıştıramasam da, projenin tamamını GitHub'a aktarabilmeniz için tüm kod tabanını bu tek dosyada bir araya getirdim.

Aşağıda projedeki her dosyanın tam yolu ve içeriği bulunmaktadır. Bu dosyaları kendi bilgisayarınızda oluşturup içeriklerini yapıştırdıktan sonra GitHub'a kolayca `push` edebilirsiniz.

---
### Dosya: `.env`
```

```
---
### Dosya: `README.md`
```md
# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.
```
---
### Dosya: `apphosting.yaml`
```yaml
# Settings to manage and configure a Firebase App Hosting backend.
# https://firebase.google.com/docs/app-hosting/configure

runConfig:
  # Increase this value if you'd like to automatically spin up
  # more instances in response to increased traffic.
  maxInstances: 1
```
---
### Dosya: `components.json`
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```
---
### Dosya: `docs/backend.json`
```json
{
  "entities": {
    "UserProfile": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "title": "UserProfile",
      "type": "object",
      "description": "Represents a user of the Makul Market App.",
      "properties": {
        "uid": {
          "type": "string",
          "description": "Unique identifier for the UserProfile entity, matching Firebase Auth UID."
        },
        "firstName": {
          "type": "string",
          "description": "The first name of the user."
        },
        "lastName": {
          "type": "string",
          "description": "The last name of the user."
        },
        "email": {
          "type": "string",
          "description": "The primary email address of the user.",
          "format": "email"
        },
        "phoneNumber": {
          "type": "string",
          "description": "The user's phone number."
        }
      },
      "required": [
        "uid",
        "firstName",
        "lastName",
        "email",
        "phoneNumber"
      ]
    },
    "UserAddress": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "title": "UserAddress",
      "type": "object",
      "description": "Represents a saved address for a user.",
      "properties": {
        "name": {
          "type": "string",
          "description": "A short name for the address (e.g., 'Ev', 'İş')."
        },
        "fullAddress": {
          "type": "string",
          "description": "The complete address string."
        },
        "icon": {
          "type": "string",
          "enum": ["Home", "Briefcase", "MapPin"],
          "description": "An icon identifier for the address type."
        }
      },
      "required": ["name", "fullAddress", "icon"]
    },
    "Product": {
      "title": "Product",
      "description": "Represents a single product available for sale.",
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Unique product identifier."
        },
        "name": {
          "type": "string"
        },
        "volume": {
          "type": "string"
        },
        "baseAmount": {
          "type": "number"
        },
        "unitType": {
          "type": "string",
          "enum": ["L", "kg", "adet"]
        },
        "category": {
          "type": "string"
        },
        "image": {
          "type": "string",
          "description": "ID for the placeholder image."
        },
        "tag": {
          "type": ["string", "null"]
        },
        "tagColor": {
          "type": ["string", "null"]
        },
        "description": {
          "type": "string"
        },
        "nutrition": {
          "type": ["object", "null"],
          "properties": {
            "kcal": {
              "type": "number"
            },
            "protein": {
              "type": "number"
            },
            "carbs": {
              "type": "number"
            },
            "fat": {
              "type": "number"
            }
          },
          "required": ["kcal", "protein", "carbs", "fat"]
        }
      },
      "required": ["id", "name", "volume", "baseAmount", "unitType", "category", "image", "description"]
    },
    "ProductPrices": {
      "title": "ProductPrices",
      "description": "Stores the prices for a single product across different markets.",
      "type": "object",
      "patternProperties": {
        "^(m[1-9]\\d*)$": {
          "type": "object",
          "properties": {
            "price": {
              "type": "number"
            },
            "oldPrice": {
              "type": "number"
            }
          },
          "required": ["price"]
        }
      },
      "additionalProperties": false
    }
  },
  "auth": {
    "providers": [
      "password",
      "google.com"
    ]
  },
  "firestore": {
    "/users/{userId}": {
      "schema": {
        "$ref": "#/entities/UserProfile"
      },
      "description": "Stores private user profile information. Access is strictly restricted. Only the authenticated user matching the {userId} can read or write their own data. Listing all users is disabled for all clients."
    },
    "/users/{userId}/addresses/{addressId}": {
      "schema": {
        "$ref": "#/entities/UserAddress"
      },
      "description": "Stores private saved addresses for a user. Access is strictly restricted to the user who owns this sub-collection."
    },
    "/products/{productId}": {
      "schema": {
        "$ref": "#/entities/Product"
      },
      "description": "Publicly readable collection of all available products."
    },
    "/prices/{productId}": {
      "schema": {
        "$ref": "#/entities/ProductPrices"
      },
      "description": "Publicly readable collection of prices for each product."
    }
  }
}
```
---
### Dosya: `firestore.rules`
```rules
/**
 * @file firestore.rules
 * @description Security rules for the Makul Market App Firestore database.
 */
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    /**
     * Checks if the currently authenticated user's UID matches the provided userId.
     * This is the foundation of the user-ownership model.
     */
    function isOwner(userId) {
      return request.auth != null && request.auth.uid == userId;
    }

    match /users/{userId} {
      /**
       * @description Manages user profile documents.
       * @path /users/{userId}
       * @allow (get, update, delete) A user can manage their own profile.
       * @allow (create) A new user can create their own profile document.
       * @deny (list) Disallows listing all users for privacy.
       */
      allow get, update, delete: if isOwner(userId);
      allow create: if isOwner(userId) && request.resource.data.uid == userId;
      allow list: if false;

      /**
       * @description Manages user address sub-collection.
       * @path /users/{userId}/addresses/{addressId}
       * @allow (read, write) A user can manage their own addresses.
       */
      match /addresses/{addressId} {
        allow read, write: if isOwner(userId);
      }
    }

    match /products/{productId} {
      /**
       * @description Publicly available product information.
       * @path /products/{productId}
       * @allow (read) Anyone can read product data.
       * @deny (write) Nobody can write to product data from the client.
       */
      allow read: if true;
      allow write: if false;
    }

    match /prices/{productId} {
      /**
       * @description Publicly available price information.
       * @path /prices/{productId}
       * @allow (read) Anyone can read price data.
       * @deny (write) Nobody can write to price data from the client.
       */
      allow read: if true;
      allow write: if false;
    }
  }
}
```
---
### Dosya: `next.config.ts`
```ts
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
```
---
### Dosya: `package.json`
```json
{
  "name": "nextn",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack -p 9002",
    "genkit:dev": "genkit start -- tsx src/ai/dev.ts",
    "genkit:watch": "genkit start -- tsx --watch src/ai/dev.ts",
    "build": "NODE_ENV=production next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@genkit-ai/google-genai": "^1.28.0",
    "@hookform/resolvers": "^4.1.3",
    "@radix-ui/react-accordion": "^1.2.3",
    "@radix-ui/react-alert-dialog": "^1.1.6",
    "@radix-ui/react-avatar": "^1.1.3",
    "@radix-ui/react-checkbox": "^1.1.4",
    "@radix-ui/react-collapsible": "^1.1.11",
    "@radix-ui/react-dialog": "^1.1.6",
    "@radix-ui/react-dropdown-menu": "^2.1.6",
    "@radix-ui/react-label": "^2.1.2",
    "@radix-ui/react-menubar": "^1.1.6",
    "@radix-ui/react-popover": "^1.1.6",
    "@radix-ui/react-progress": "^1.1.2",
    "@radix-ui/react-radio-group": "^1.2.3",
    "@radix-ui/react-scroll-area": "^1.2.3",
    "@radix-ui/react-select": "^2.1.6",
    "@radix-ui/react-separator": "^1.1.2",
    "@radix-ui/react-slider": "^1.2.3",
    "@radix-ui/react-slot": "^1.2.3",
    "@radix-ui/react-switch": "^1.1.3",
    "@radix-ui/react-tabs": "^1.1.3",
    "@radix-ui/react-toast": "^1.2.6",
    "@radix-ui/react-tooltip": "^1.1.8",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "date-fns": "^3.6.0",
    "dotenv": "^16.5.0",
    "embla-carousel-react": "^8.6.0",
    "firebase": "^11.9.1",
    "genkit": "^1.28.0",
    "lucide-react": "^0.475.0",
    "next": "15.5.9",
    "patch-package": "^8.0.0",
    "react": "^19.2.1",
    "react-day-picker": "^9.11.3",
    "react-dom": "^19.2.1",
    "react-hook-form": "^7.54.2",
    "recharts": "^2.15.1",
    "tailwind-merge": "^3.0.1",
    "tailwindcss-animate": "^1.0.7",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^19.2.1",
    "@types/react-dom": "^19.2.1",
    "genkit-cli": "^1.28.0",
    "postcss": "^8",
    "tailwindcss": "^3.4.1",
    "typescript": "^5"
  }
}
```
---
### Dosya: `src/ai/dev.ts`
```ts
import { config } from 'dotenv';
config();

import '@/ai/flows/ai-recipe-generator.ts';
```
---
### Dosya: `src/ai/flows/ai-recipe-generator.ts`
```ts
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
  input: { schema: z.object({
    userPrompt: z.string(),
    pantryProductsList: z.string(),
    productsJson: z.string(),
    recipeCategoriesJson: z.string()
  })},
  output: { schema: RecipeSchema },
  prompt: `You are an expert chef and dietician for MarketApp. Your primary goal is to generate creative, delicious, and accurate recipes based on user requests.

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
1.  **Recipe Title:** Create a creative and appealing title, max 70 characters. If the user's prompt is vague, create a "Sürpriz Şef Tabağı".
2.  **Ingredients:**
    *   The 'productId' for every ingredient MUST be an 'id' from the Available Products JSON.
    *   The 'reqUnit' for every ingredient MUST EXACTLY match the 'unitType' of the corresponding product.
    *   Select between 2 and 10 ingredients for the recipe.
    *   If the user's prompt mentions ingredients (e.g., "domates ve makarna"), find the closest match in the Available Products and use them.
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
    const recipeCategoriesForAI = RECIPE_CATEGORIES.map(c => ({id: c.id, name: c.name}));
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
```
---
### Dosya: `src/ai/genkit.ts`
```ts
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-2.5-flash',
});
```
---
### Dosya: `src/app/cerez-politikasi/page.tsx`
```tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Çerez Politikası',
};

export default function CerezPolitikasiPage() {
  return (
    <div className="p-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="w-4 h-4" />
        Profile Dön
      </Link>
      <h1 className="text-3xl font-black text-foreground mb-4">Çerez Politikası</h1>
      <div className="prose prose-lg prose-p:text-muted-foreground prose-h2:text-foreground prose-h3:text-foreground prose-strong:text-foreground prose-ul:text-muted-foreground max-w-none bg-card border rounded-2xl p-8">
        
        <p><strong>Son Güncelleme Tarihi:</strong> [GG.AA.YYYY]</p>

        <p>
            Biz, [Şirket Adınız] ("Şirket", "biz", "bize" veya "bizim") olarak, web sitemiz www.makulmarket.com ("Site") ve mobil uygulamamız ("Uygulama") aracılığıyla sunduğumuz hizmetlerin ("Hizmetler") bir parçası olarak çerezler ve benzeri teknolojiler kullanmaktayız. Bu Çerez Politikası, bu teknolojilerin ne olduğunu ve bunları neden kullandığımızı açıklamaktadır.
        </p>

        <h2 className="text-xl font-bold border-b pb-2 mb-4 mt-8">LÜTFEN DİKKAT: Bu Bir Şablondur</h2>
        <p className="font-bold text-destructive">
            Bu metin, yasal geçerliliği olan bir çerez politikası DEĞİLDİR. Yalnızca bir avukatın veya yasal danışmanın doldurması için hazırlanmış profesyonel bir şablondur. Platformunuzu canlıya almadan önce bu metni mutlaka bir hukuk uzmanıyla birlikte kendi iş modelinize ve yürürlükteki yasalara (KVKK, GDPR vb.) göre düzenlemelisiniz.
        </p>

        <h3 className="font-bold mt-6">1. Çerez Nedir?</h3>
        <p>
            Çerezler, bir web sitesini ziyaret ettiğinizde bilgisayarınıza veya mobil cihazınıza yerleştirilen küçük metin dosyalarıdır. Çerezler, web sitelerinin daha verimli çalışmasını sağlamak, kullanıcı deneyimini kişiselleştirmek ve site sahiplerine analitik bilgiler sunmak için yaygın olarak kullanılır.
        </p>

        <h3 className="font-bold mt-6">2. Çerezleri Neden Kullanıyoruz?</h3>
        <p>
            Çerezleri birkaç farklı nedenle kullanıyoruz:
        </p>
        <ul>
            <li>Hizmetlerimizin teknik olarak çalışması için gerekli olan bazı çerezler vardır; bunlara "zorunlu" veya "kesinlikle gerekli" çerezler diyoruz.</li>
            <li>Diğer çerezler, kullanıcılarımızın ilgi alanlarını izlememize ve hedeflememize olanak tanıyarak Hizmetlerimizdeki deneyimi geliştirmemizi sağlar ("performans" ve "işlevsellik" çerezleri).</li>
            <li>Üçüncü taraflar, Hizmetlerimiz aracılığıyla reklam, analiz ve diğer amaçlar için çerezler sunabilir.</li>
        </ul>

        <h3 className="font-bold mt-6">3. Kullandığımız Çerez Türleri</h3>
        <ul>
            <li>
                <strong>Zorunlu Çerezler:</strong> Bu çerezler, size Hizmetlerimiz aracılığıyla sunulan özellikleri sağlamak ve güvenli alanlara erişim gibi bazı temel işlevleri kullanabilmeniz için kesinlikle gereklidir. Oturum yönetimi, sepet bilgilerinin korunması gibi işlevler bu çerezlerle sağlanır.
            </li>
            <li>
                <strong>Performans ve Analiz Çerezleri:</strong> Bu çerezler, Hizmetlerimizin nasıl kullanıldığı veya pazarlama kampanyalarımızın ne kadar etkili olduğu hakkında bilgi toplamak için kullanılır. Bu, web sitemizi ve uygulamamızı sizin için geliştirmemize yardımcı olur. (Örn: Google Analytics).
            </li>
            <li>
                <strong>İşlevsellik Çerezleri:</strong> Bu çerezler, yaptığınız seçimleri (kullanıcı adınız, diliniz veya bulunduğunuz bölge gibi) hatırlamak ve daha gelişmiş, kişisel özellikler sağlamak için kullanılır.
            </li>
             <li>
                <strong>Reklam ve Pazarlama Çerezleri (Eğer Kullanılıyorsa):</strong> Bu çerezler, pazarlama mesajlarını sizinle daha alakalı hale getirmek için kullanılır. [Eğer kullanılıyorsa, hangi servislerin kullanıldığı burada belirtilmelidir].
            </li>
        </ul>

        <h3 className="font-bold mt-6">4. Çerezleri Nasıl Kontrol Edebilirsiniz?</h3>
        <p>
            Çerezleri kabul etme veya reddetme hakkına sahipsiniz. Tarayıcı ayarlarınızı değiştirerek çerez tercihlerinizi yönetebilirsiniz. Çoğu tarayıcı, çerezleri otomatik olarak kabul eder, ancak isterseniz genellikle tarayıcınızın ayarlarını çerezleri reddedecek şekilde değiştirebilirsiniz.
        </p>
        <p>
            Zorunlu çerezleri reddetmeyi seçerseniz, web sitemizi ve uygulamamızı kullanmaya devam edebilirsiniz ancak bazı işlevlere ve alanlara erişiminiz kısıtlanabilir.
        </p>

        <h3 className="font-bold mt-6">5. Politika Değişiklikleri</h3>
        <p>
            Bu Çerez Politikasını zaman zaman güncelleyebiliriz. Değişiklik yaptığımızda, bu sayfanın başındaki "Son Güncelleme Tarihi"ni revize edeceğiz. Herhangi bir önemli değişiklik durumunda sizi bilgilendireceğiz.
        </p>

        <h3 className="font-bold mt-6">6. İletişim</h3>
        <p>
            Çerez kullanımımızla ilgili herhangi bir sorunuz varsa, lütfen bizimle iletişime geçin: [E-posta Adresiniz]
        </p>
      </div>
    </div>
  );
}
```
---
### Dosya: `src/app/fonts.ts`
```ts
import { PT_Sans } from 'next/font/google';

export const ptSans = PT_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-pt-sans',
  display: 'swap',
});
```
---
### Dosya: `src/app/gizlilik-politikasi/page.tsx`
```tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Gizlilik Politikası',
};

export default function GizlilikPolitikasiPage() {
  return (
    <div className="p-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="w-4 h-4" />
        Profile Dön
      </Link>
      <h1 className="text-3xl font-black text-foreground mb-4">Gizlilik Politikası</h1>
      <div className="prose prose-lg prose-p:text-muted-foreground prose-h2:text-foreground prose-h3:text-foreground prose-strong:text-foreground prose-ul:text-muted-foreground max-w-none bg-card border rounded-2xl p-8">
        
        <p><strong>Yürürlülük Tarihi:</strong> [GG.AA.YYYY]</p>
        <p>
            Bu Gizlilik Politikası, [Şirket Adınız] ("biz", "bize" veya "bizim") olarak www.makulmarket.com web sitesini ("Site") ve Makul Market mobil uygulamasını ("Uygulama") (topluca "Hizmetler") kullandığınızda kişisel bilgilerinizi nasıl topladığımızı, kullandığımızı, ifşa ettiğimizi ve koruduğumuzu açıklamaktadır.
        </p>

        <h2 className="text-xl font-bold border-b pb-2 mb-4 mt-8">LÜTFEN DİKKAT: Bu Bir Şablondur</h2>
        <p className="font-bold text-destructive">
            Bu metin, yasal geçerliliği olan bir gizlilik politikası DEĞİLDİR. Yalnızca bir avukatın veya yasal danışmanın doldurması için hazırlanmış profesyonel bir şablondur. Platformunuzu canlıya almadan önce bu metni mutlaka bir hukuk uzmanıyla birlikte kendi iş modelinize ve yürürlükteki yasalara (KVKK, GDPR vb.) göre düzenlemelisiniz.
        </p>
        
        <h3 className="font-bold mt-6">1. Topladığımız Bilgiler</h3>
        <p>Sizden aşağıdaki türde bilgiler toplayabiliriz:</p>
        <ul>
            <li><strong>Kayıt Bilgileri:</strong> Bir hesap oluşturduğunuzda, adınız, soyadınız, e-posta adresiniz ve telefon numaranız gibi kişisel bilgilerinizi toplarız.</li>
            <li><strong>Kullanım Verileri:</strong> Hizmetlerimizi nasıl kullandığınıza dair bilgiler; favori ürünleriniz, oluşturduğunuz tarifler, arama geçmişiniz ve uygulama içi etkileşimleriniz gibi verileri içerir.</li>
            <li><strong>Konum Bilgileri:</strong> Size daha iyi hizmet sunabilmek amacıyla (örneğin, konuma özel fiyatlar göstermek için) izninizle konum bilgilerinizi toplayabiliriz.</li>
            <li><strong>Teknik Veriler:</strong> IP adresi, cihaz türü, işletim sistemi, tarayıcı türü gibi teknik veriler.</li>
        </ul>

        <h3 className="font-bold mt-6">2. Bilgileri Nasıl Kullanıyoruz?</h3>
        <p>Topladığımız bilgileri aşağıdaki amaçlarla kullanırız:</p>
        <ul>
            <li>Hizmetlerimizi sunmak, sürdürmek ve iyileştirmek.</li>
            <li>Hesabınızı yönetmek ve size müşteri desteği sağlamak.</li>
            <li>Deneyiminizi kişiselleştirmek; örneğin size özel tarifler sunmak.</li>
            <li>Hizmetlerimizdeki değişiklikler, güncellemeler veya güvenlik uyarıları hakkında sizi bilgilendirmek.</li>
            <li>Yasal yükümlülüklerimize uymak ve dolandırıcılığı önlemek.</li>
        </ul>

        <h3 className="font-bold mt-6">3. Bilgilerin Paylaşımı</h3>
        <p>
            Kişisel bilgilerinizi, yasal bir zorunluluk olmadıkça veya sizin açık rızanız bulunmadıkça üçüncü taraflarla pazarlama amacıyla paylaşmayız. Bilgilerinizi şu durumlarda paylaşabiliriz:
        </p>
        <ul>
            <li><strong>Hizmet Sağlayıcılar:</strong> Altyapımızı barındıran (hosting), analiz hizmetleri sunan veya müşteri hizmetleri sağlayan üçüncü taraf şirketlerle, yalnızca hizmetlerini yerine getirebilmeleri için gerekli olan ölçüde.</li>
            <li><strong>Yasal Gereklilikler:</strong> Yasal bir sürece uymak, devlet taleplerine yanıt vermek veya haklarımızı korumak için bilgilerinizi ifşa edebiliriz.</li>
        </ul>

        <h3 className="font-bold mt-6">4. Kullanıcı Olarak Haklarınız</h3>
        <p>
            İlgili veri koruma yasaları kapsamında aşağıdaki haklara sahipsiniz:
        </p>
        <ul>
            <li>Kişisel verilerinize erişme,</li>
            <li>Verilerinizin düzeltilmesini talep etme,</li>
            <li>Verilerinizin silinmesini talep etme ("unutulma hakkı"),</li>
            <li>Veri işlemeye itiraz etme,</li>
            <li>Veri taşınabilirliği hakkı.</li>
        </ul>
        <p>Bu haklarınızı kullanmak için lütfen aşağıdaki iletişim bilgileri üzerinden bizimle iletişime geçin.</p>

        <h3 className="font-bold mt-6">5. Veri Güvenliği</h3>
        <p>
            Kişisel bilgilerinizi yetkisiz erişime, değişikliğe, ifşaya veya imhaya karşı korumak için makul idari, teknik ve fiziksel güvenlik önlemleri alıyoruz. Ancak, internet üzerinden hiçbir aktarım yönteminin veya elektronik depolama yönteminin %100 güvenli olmadığını lütfen unutmayın.
        </p>

        <h3 className="font-bold mt-6">6. Bu Politikadaki Değişiklikler</h3>
        <p>
            Bu Gizlilik Politikasını zaman zaman güncelleyebiliriz. Politikada değişiklik yaptığımızda, bu sayfanın başındaki "Yürürlülük Tarihi"ni güncelleyeceğiz ve önemli değişiklikler olması durumunda sizi bilgilendireceğiz.
        </p>

        <h3 className="font-bold mt-6">7. İletişim</h3>
        <p>
            Bu Gizlilik Politikası veya veri uygulamalarımız hakkında sorularınız varsa, lütfen bizimle iletişime geçin:
        </p>
        <p>
            <strong>Veri Sorumlusu:</strong> [Veri Sorumlusunun Adı / Şirket Adı]<br/>
            <strong>E-posta:</strong> [E-posta Adresiniz]<br/>
            <strong>Adres:</strong> [Şirket Adresiniz]
        </p>
      </div>
    </div>
  );
}
```
---
### Dosya: `src/app/globals.css`
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 48 27% 96%; /* Warm White: #F7F6F2 */
    --foreground: 140 10% 20%; /* Dark Sage Gray */

    --card: 48 27% 96%; /* Warm White, same as background */
    --card-foreground: 140 10% 20%; /* Dark Sage Gray */

    --popover: 48 27% 96%;
    --popover-foreground: 140 10% 20%;

    --primary: 139 23% 64%; /* Modern Sage: #8EB69B */
    --primary-foreground: 140 10% 20%; /* Dark Sage Gray for contrast */

    --secondary: 139 30% 95%; /* Light Sage */
    --secondary-foreground: 139 10% 30%; /* Darker text */

    --muted: 139 30% 95%;
    --muted-foreground: 139 10% 45%;

    --accent: 23 100% 76%; /* Apricot: #FFB084 */
    --accent-foreground: 23 60% 25%; /* Dark Apricot/Brown text */
    
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;

    --border: 139 20% 90%;
    --input: 139 20% 90%;
    --ring: 139 23% 64%;

    --chart-1: 12 76% 61%;
    --chart-2: 173 58% 39%;
    --chart-3: 197 37% 24%;
    --chart-4: 43 74% 66%;
    --chart-5: 27 87% 67%;
    
    --radius: 0.8rem;
  }

  .dark {
    --background: 140 10% 10%; /* Dark Sage Gray */
    --foreground: 48 25% 96%; /* Warm White */

    --card: 140 10% 12%;
    --card-foreground: 48 25% 96%;

    --popover: 140 10% 12%;
    --popover-foreground: 48 25% 96%;

    --primary: 139 25% 70%; /* Lighter Sage for dark mode */
    --primary-foreground: 140 10% 10%; /* Dark Sage for text on primary */

    --secondary: 140 10% 18%;
    --secondary-foreground: 48 15% 80%;

    --muted: 140 10% 18%;
    --muted-foreground: 48 15% 65%;

    --accent: 23 100% 76%; /* Apricot: #FFB084 */
    --accent-foreground: 23 60% 25%; /* Dark Apricot/Brown text */

    --destructive: 0 70% 45%;
    --destructive-foreground: 0 0% 98%;
    
    --border: 140 10% 20%;
    --input: 140 10% 20%;
    --ring: 139 25% 70%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}

@keyframes ping-pong {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(200%); }
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

@supports (padding-bottom: env(safe-area-inset-bottom)) {
  .pb-safe { padding-bottom: max(env(safe-area-inset-bottom), 12px); }
  .cart-safe-bottom { bottom: calc(4rem + max(env(safe-area-inset-bottom), 12px) + 16px); }
}
@supports not (padding-bottom: env(safe-area-inset-bottom)) {
  .pb-safe { padding-bottom: 12px; }
  .cart-safe-bottom { bottom: calc(4rem + 12px + 16px); }
}
```
---
### Dosya: `src/app/layout.tsx`
```tsx
import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { KilerProvider } from "@/context/KilerContext";
import Header from '@/components/app/Header';
import BottomNav from '@/components/app/BottomNav';
import ProductDetailModal from '@/components/app/ProductDetailModal';
import RecipeDetailModal from '@/components/app/RecipeDetailModal';
import ComparisonModal from '@/components/app/ComparisonModal';
import { ptSans } from './fonts';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase';

export const metadata: Metadata = {
  title: {
    template: '%s | Makul Market',
    default: 'Makul Market - Fiyatları Kıyasla, Kâr Et',
  },
  description: 'Akıllı alışveriş platformu Makul Market ile market fiyatlarını karşılaştırın, en ucuz sepeti anında oluşturun ve tasarruf edin. Yapay zeka ile size özel tarifler bulun.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={ptSans.variable}>
      <body className="font-body bg-background text-foreground selection:bg-primary/20">
        <FirebaseClientProvider>
          <KilerProvider>
            <div className="w-full max-w-5xl mx-auto bg-card shadow-2xl relative flex flex-col h-[100dvh] overflow-hidden">
              <Header />
              <main className="w-full flex-1 overflow-y-auto bg-background relative pt-2 pb-48">
                {children}
              </main>
              <BottomNav />
              <ProductDetailModal />
              <RecipeDetailModal />
              <ComparisonModal />
            </div>
            <Toaster />
          </KilerProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
```
---
### Dosya: `src/app/page.tsx`
```tsx
"use client";

import { useState } from 'react';
import { Search, Sparkles, GitCompare, MapPin, DatabaseZap, Scale } from 'lucide-react';
import MarketView from "@/components/app/MarketView";
import { MARKET_CATEGORIES } from "@/lib/data";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useKilerContext } from '@/context/KilerContext';
import { Skeleton } from '@/components/ui/skeleton';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const { products, isUserLoading } = useKilerContext();

  return (
    <div className="animate-in fade-in duration-500">
      {/* === Hero Section === */}
      <div className="p-6 pt-8 pb-10 bg-gradient-to-br from-background via-emerald-50/50 to-background">
        <div className="max-w-2xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-8 h-8 text-primary animate-pulse" />
            <h1 className="text-4xl sm:text-5xl font-black text-foreground tracking-tighter">
              Akıllı Alışverişe Başla
            </h1>
          </div>
          <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-md mx-auto">
            Market fiyatlarını karşılaştır, en ucuz sepeti anında oluştur ve kâr et.
          </p>

          <div className="relative max-w-lg mx-auto">
            <Input
              type="text"
              placeholder="Hangi ürünü arıyorsunuz? (Örn: Süt, Domates...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-base rounded-full py-4 pl-12 pr-32 sm:pr-28 h-16 border-2 focus-visible:ring-primary/20 focus-visible:ring-4"
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Button 
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full h-12 px-6 font-bold shadow-lg shadow-primary/20"
              onClick={() => { /* Future: could auto-scroll to results */ }}
            >
              Ara
            </Button>
          </div>
        </div>
      </div>

      {/* === Platform Features Section === */}
      <div className="py-16 bg-background">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-foreground tracking-tight">
              Neden Makul Market?
            </h2>
            <p className="mt-2 text-lg text-muted-foreground max-w-2xl mx-auto">
              Veri altyapımız ve benzersiz özelliklerimizle alışveriş deneyimini yeniden tanımlıyoruz.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex gap-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <GitCompare className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-black text-foreground mb-1">Şeffaf Fiyat Karşılaştırması</h3>
                <p className="text-sm text-secondary-foreground">
                  Her ürün için tüm market fiyatlarını tek ekranda gör, en akıllı kararı anında ver.
                </p>
              </div>
            </div>
            <div className="flex gap-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-black text-foreground mb-1">Konuma Özel Fiyatlar</h3>
                <p className="text-sm text-secondary-foreground">
                  Sana en yakın marketlerdeki güncel fiyatları keşfet, size özel fırsatları yakala.
                </p>
              </div>
            </div>
            <div className="flex gap-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <DatabaseZap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-black text-foreground mb-1">Güvenilir ve Anlık Veri</h3>
                <p className="text-sm text-secondary-foreground">
                  Milyonlarca fiyat verisi, algoritmalarla anlık işlenir ve sana en doğru bilgiyi sunmak için sürekli doğrulanır.
                </p>
              </div>
            </div>
            <div className="flex gap-5">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Scale className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-black text-foreground mb-1">Gerçek Maliyet Hesabı</h3>
                <p className="text-sm text-secondary-foreground">
                  Farklı gramajlar seni yanıltmasın. Ürünleri birim fiyatlarına (KG/LT) göre sıralayarak en adil karşılaştırmayı yap.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* === Market View Section === */}
      <div className="border-t border-border">
        {isUserLoading ? (
            <div className="p-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-3xl" />)}
              </div>
            </div>
        ) : (
          <MarketView 
            products={products} 
            categories={MARKET_CATEGORIES}
            searchQuery={searchQuery}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
        )}
      </div>
    </div>
  );
}
```
---
### Dosya: `src/app/profile/page.tsx`
```tsx
import type { Metadata } from 'next';
import ProfileView from "@/components/app/ProfileView";

export const metadata: Metadata = {
  title: 'Profilim',
  description: 'Kullanıcı profilinizi yönetin, sipariş geçmişinizi, favorilerinizi, adreslerinizi ve ayarlarınızı görüntüleyin.',
};

export default function ProfilePage() {
  return (
    <div className="animate-in fade-in duration-500">
      <ProfileView />
    </div>
  );
}
```
---
### Dosya: `src/app/recipes/actions.ts`
```ts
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
```
---
### Dosya: `src/app/recipes/page.tsx`
```tsx
import type { Metadata } from 'next';
import RecipeView from "@/components/app/RecipeView";
import { STATIC_RECIPES, RECIPE_CATEGORIES } from "@/lib/data";

export const metadata: Metadata = {
  title: 'Yapay Zeka Tarifler',
  description: 'Elinizdeki malzemelerle veya canınızın istediği bir yemeğe göre yapay zeka şefimizden size özel tarifler alın.',
};

export default function RecipesPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <RecipeView staticRecipes={STATIC_RECIPES} categories={RECIPE_CATEGORIES} />
    </div>
  );
}
```
---
### Dosya: `src/app/uyelik-sozlesmesi/page.tsx`
```tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Üyelik Sözleşmesi',
};

export default function UyelikSozlesmesiPage() {
  return (
    <div className="p-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Link href="/profile" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground mb-6">
        <ChevronLeft className="w-4 h-4" />
        Profile Dön
      </Link>
      <h1 className="text-3xl font-black text-foreground mb-4">Üyelik Sözleşmesi</h1>
      <div className="prose prose-lg prose-p:text-muted-foreground prose-h2:text-foreground prose-h3:text-foreground prose-strong:text-foreground prose-ul:text-muted-foreground max-w-none bg-card border rounded-2xl p-8">
        
        <p><strong>Yürürlülük Tarihi:</strong> [GG.AA.YYYY]</p>
        
        <p>
            Lütfen platformumuzu kullanmadan önce bu üyelik sözleşmesini dikkatlice okuyunuz. Platforma üye olarak ve hizmetleri kullanarak, aşağıda belirtilen şartları kabul etmiş sayılırsınız.
        </p>

        <h2 className="text-xl font-bold border-b pb-2 mb-4 mt-8">LÜTFEN DİKKAT: Bu Bir Şablondur</h2>
        <p className="font-bold text-destructive">
            Bu metin, yasal geçerliliği olan bir üyelik sözleşmesi DEĞİLDİR. Yalnızca bir avukatın veya yasal danışmanın doldurması için hazırlanmış profesyonel bir şablondur. Platformunuzu canlıya almadan önce bu metni mutlaka bir hukuk uzmanıyla birlikte kendi iş modelinize göre düzenlemelisiniz.
        </p>
        
        <h3 className="font-bold mt-6">1. Taraflar</h3>
        <p>
            İşbu sözleşme, bir tarafta [Şirket Tam Adı], [Şirket Adresi] adresinde mukim ("Şirket" veya "Makul Market") ile diğer tarafta Makul Market platformuna ("Platform") üye olan kullanıcı ("Üye") arasında akdedilmiştir.
        </p>

        <h3 className="font-bold mt-6">2. Sözleşmenin Konusu</h3>
        <p>
            Bu sözleşmenin konusu, Üye'nin Platform tarafından sunulan market fiyat karşılaştırma, sepet optimizasyonu, yapay zeka destekli tarif oluşturma ve ilgili diğer hizmetlerden ("Hizmetler") yararlanma şartlarının ve tarafların karşılıklı hak ve yükümlülüklerinin belirlenmesidir.
        </p>

        <h3 className="font-bold mt-6">3. Üyelik Şartları</h3>
        <ul>
            <li>Üye, platforma kayıt olurken verdiği bilgilerin (isim, e-posta, telefon vb.) doğru, güncel ve eksiksiz olduğunu beyan ve taahhüt eder.</li>
            <li>Üyelik kişiseldir ve başkasına devredilemez. Şifre güvenliğinden Üye sorumludur.</li>
            <li>Üye, 18 yaşından büyük olduğunu ve bu sözleşmeyi akdetmek için yasal ehliyete sahip olduğunu kabul eder.</li>
        </ul>

        <h3 className="font-bold mt-6">4. Tarafların Hak ve Yükümlülükleri</h3>
        <p><strong>4.1. Üye'nin Yükümlülükleri:</strong></p>
        <ul>
            <li>Platformu yasa dışı amaçlarla veya sözleşmeye aykırı bir şekilde kullanmamayı.</li>
            <li>Platformun işleyişini engelleyecek veya aksatacak herhangi bir eylemde bulunmamayı.</li>
            <li>Diğer kullanıcıların bilgilerine izinsiz erişmemeyi.</li>
        </ul>
        <p><strong>4.2. Şirket'in Yükümlülükleri:</strong></p>
        <ul>
            <li>Hizmetleri kesintisiz bir şekilde sunmak için makul çabayı göstermeyi.</li>
            <li>Üye'nin kişisel verilerini Gizlilik Politikası'na uygun olarak korumayı.</li>
            <li>Hizmetlerde yapılacak önemli değişiklikleri Üye'ye bildirmeyi.</li>
        </ul>

        <h3 className="font-bold mt-6">5. Hizmetler ve Sorumluluğun Sınırlandırılması</h3>
        <ul>
            <li>Makul Market, marketlerden toplanan fiyat verilerinin doğruluğu, güncelliği ve eksiksizliği konusunda garanti vermez. Fiyatlar bilgilendirme amaçlıdır ve nihai satın alma kararından önce ilgili marketin kendi platformunda teyit edilmelidir.</li>
            <li>Yapay zeka tarafından üretilen tarifler yalnızca birer öneridir. Alerjiler, diyet kısıtlamaları veya sağlık durumları gibi özel koşullardan Üye kendisi sorumludur.</li>
            <li>Şirket, teknik arızalar, bakım çalışmaları veya mücbir sebepler nedeniyle hizmette yaşanabilecek kesintilerden sorumlu tutulamaz.</li>
        </ul>

        <h3 className="font-bold mt-6">6. Fikri Mülkiyet Hakları</h3>
        <p>
            Platformun tasarımı, yazılımı, metinleri, görselleri ve diğer tüm içeriği ("İçerik") Şirket'e aittir veya lisanslıdır ve fikri mülkiyet yasalarıyla korunmaktadır. Üye, İçeriği Şirket'in yazılı izni olmaksızın kopyalayamaz, çoğaltamaz, dağıtamaz veya türev çalışmalarını oluşturamaz.
        </p>

        <h3 className="font-bold mt-6">7. Sözleşmenin Feshi</h3>
        <p>
            Üye, dilediği zaman hesabını silerek üyeliğini sonlandırabilir. Şirket, Üye'nin bu sözleşme şartlarından herhangi birini ihlal etmesi durumunda, önceden bildirimde bulunmaksızın üyeliği askıya alma veya feshetme hakkını saklı tutar.
        </p>

        <h3 className="font-bold mt-6">8. Uygulanacak Hukuk ve Yetki</h3>
        <p>
            İşbu sözleşmeden doğacak her türlü uyuşmazlığın çözümünde Türk Hukuku uygulanacak olup, [Şehir Adı] Mahkemeleri ve İcra Daireleri yetkilidir.
        </p>

        <h3 className="font-bold mt-6">9. İletişim</h3>
        <p>
            Bu sözleşmeyle ilgili her türlü soru ve bildirim için aşağıdaki adresten bizimle iletişime geçebilirsiniz: [E-posta Adresiniz]
        </p>
      </div>
    </div>
  );
}
```
---
### Dosya: `src/components/FirebaseErrorListener.tsx`
```tsx
'use client';

import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * An invisible component that listens for globally emitted 'permission-error' events.
 * It throws any received error to be caught by Next.js's global-error.tsx.
 */
export function FirebaseErrorListener() {
  // Use the specific error type for the state for type safety.
  const [error, setError] = useState<FirestorePermissionError | null>(null);

  useEffect(() => {
    // The callback now expects a strongly-typed error, matching the event payload.
    const handleError = (error: FirestorePermissionError) => {
      // Set error in state to trigger a re-render.
      setError(error);
    };

    // The typed emitter will enforce that the callback for 'permission-error'
    // matches the expected payload type (FirestorePermissionError).
    errorEmitter.on('permission-error', handleError);

    // Unsubscribe on unmount to prevent memory leaks.
    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  // On re-render, if an error exists in state, throw it.
  if (error) {
    throw error;
  }

  // This component renders nothing.
  return null;
}
```
---
### Dosya: `src/components/app/AddressIcon.tsx`
```tsx
import { Home, Briefcase, MapPin } from 'lucide-react';
import type { UserAddress } from '@/lib/types';

export const AddressIcon = ({ icon, className }: { icon: UserAddress['icon'], className?: string }) => {
  switch (icon) {
    case 'Home': return <Home className={className} />;
    case 'Briefcase': return <Briefcase className={className} />;
    default: return <MapPin className={className} />;
  }
};
```
---
### Dosya: `src/components/app/BottomNav.tsx`
```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Store, ChefHat, User } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { name: 'Market', href: '/', icon: Store },
    { name: 'Tarifler', href: '/recipes', icon: ChefHat },
    { name: 'Profil', href: '/profile', icon: User },
  ];

  return (
    <nav className="absolute bottom-0 left-0 right-0 z-50 flex justify-center px-4 pb-safe pointer-events-none">
      <div className="w-full max-w-md bg-card/70 backdrop-blur-2xl border rounded-full shadow-2xl shadow-primary/10 pointer-events-auto">
        <div className="flex justify-around items-center h-16 px-2 select-none">
          {tabs.map((tab) => {
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  'relative flex flex-col items-center justify-center w-full h-full transition-colors duration-300 active:scale-95 group rounded-full',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-primary'
                )}
              >
                <span className={cn(
                  "absolute top-1.5 h-0.5 w-8 bg-primary rounded-b-full transition-opacity duration-300",
                  isActive ? "opacity-100 animate-in fade-in-0 zoom-in-50" : "opacity-0"
                )} />
                <tab.icon
                  className={cn('w-6 h-6 mb-0.5 transition-transform duration-300', isActive ? 'scale-110' : 'group-hover:scale-105')}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className="text-[10px] font-black tracking-wide">{tab.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
```
---
### Dosya: `src/components/app/ComparisonModal.tsx`
```tsx
"use client";

import { useKilerContext } from '@/context/KilerContext';
import { useCartOptimization } from '@/lib/hooks';
import { X, Sparkles, SplitSquareHorizontal, Star, ArrowRight, Info, AlertTriangle, ExternalLink, Check, Network, CheckCircle2, ChevronLeft, MapPin, Home, Briefcase, CreditCard } from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';
import { getImageUrl } from '@/lib/placeholder-images';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Market, CartItem, UserAddress } from '@/lib/types';
import { AddressIcon } from '@/components/app/AddressIcon';
import { useRouter } from 'next/navigation';

export default function ComparisonModal() {
  const { isCompareOpen, closeCompare, cart, priceMatrix, user, pendingCheckout, setPendingCheckout, transferState, setTransferState, addOrder, addresses, selectedAddressId } = useKilerContext();
  const { comparisonResults, smartSplitOptimization } = useCartOptimization(cart, priceMatrix);
  const router = useRouter();
  
  const handleStartTransfer = (marketsToTransfer: Market[], checkoutTotal: number, breakdownData?: Record<string, CartItem[]>, missingItemsList: string[] = []) => {
    if (!user) {
      setPendingCheckout(true);
      closeCompare();
      router.push('/profile');
      return;
    }

    let finalBreakdown = breakdownData;
    let calculatedCheckoutTotal = checkoutTotal;

    if (!finalBreakdown && marketsToTransfer.length === 1) {
      const targetMarketId = marketsToTransfer[0].id;
      const validItems = cart.filter(item => priceMatrix[item.product.id]?.[targetMarketId] !== undefined);
      finalBreakdown = { [targetMarketId]: validItems };
      calculatedCheckoutTotal = validItems.reduce((sum, item) => sum + priceMatrix[item.product.id][targetMarketId].price * item.quantity, 0) + marketsToTransfer[0].deliveryFee;
    }

    setTransferState({ 
      status: 'transferring', 
      markets: marketsToTransfer, 
      breakdown: finalBreakdown, 
      clickedLinks: [], 
      totalPrice: Number(calculatedCheckoutTotal.toFixed(2)),
      missingItemsList: missingItemsList 
    });
    // Simulate transfer process
    setTimeout(() => setTransferState(prev => ({ ...prev, status: 'success' })), 2500); 
  };


  const handleExternalLink = (mId: string, url: string) => { 
    window.open(url, '_blank', 'noopener,noreferrer');
    setTransferState(prev => ({ ...prev, clickedLinks: [...new Set([...prev.clickedLinks, mId])] }));
  };

  const finishAllTransfers = () => {
    const orderedItems: CartItem[] = [];
    Object.values(transferState.breakdown || {}).forEach(items => orderedItems.push(...items));
    
    addOrder({
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }),
      items: orderedItems,
      total: transferState.totalPrice,
      markets: transferState.markets.map(m => m.name)
    });
    
    // Reset states
    setTransferState({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] });
    closeCompare();
  };
  
  if (!isCompareOpen) return null;

  const renderContent = () => {
    switch (transferState.status) {
      case 'transferring':
      case 'success':
        return <CheckoutTransferStep state={transferState} onLinkClick={handleExternalLink} onFinish={finishAllTransfers} />;
      default:
        return <ComparisonStep results={comparisonResults} split={smartSplitOptimization} onSelect={handleStartTransfer} />;
    }
  };

  return (
    <Dialog open={isCompareOpen} onOpenChange={(open) => { if (!open) { closeCompare(); setTransferState({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] }); }}}>
      <DialogContent className="max-w-2xl p-0 gap-0 rounded-t-[32px] sm:rounded-[32px] overflow-hidden max-h-[90dvh] flex flex-col">
        {transferState.status === 'idle' && (
          <DialogHeader className="p-6 flex-row items-center justify-between border-b">
            <div>
              <DialogTitle className="text-xl font-black">Senin Kararın</DialogTitle>
              <p className="text-xs font-bold text-primary mt-1 uppercase flex items-center gap-1"><Sparkles className="w-3.5 h-3.5"/> Tüm senaryolar analiz edildi</p>
            </div>
          </DialogHeader>
        )}
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}

const ComparisonStep = ({ results, split, onSelect }: { results: any[], split: any, onSelect: any }) => (
  <div className="flex-1 overflow-y-auto p-5 space-y-6">
    {split && split.savedAmount > 0 && (
      <div className="animate-in slide-in-from-bottom-5 duration-500 delay-100">
        <h3 className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-3 px-1">Sistem Önerisi (Maksimum Kâr)</h3>
        <div className="bg-gradient-to-br from-primary to-green-800 rounded-[24px] p-1 shadow-xl shadow-primary/20">
          <div className="bg-card rounded-[22px] p-5 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 opacity-[0.03] pointer-events-none"><SplitSquareHorizontal className="w-48 h-48 text-foreground" /></div>
            
            <div className="flex items-center gap-4 mb-4">
                <div className="flex -space-x-2">
                    {split.markets.map((m: Market) => (
                        <div key={m.id} style={{backgroundColor: m.color}} className={cn('w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-lg shadow-md border-2 border-card')}>{m.logo}</div>
                    ))}
                </div>
                <div>
                    <div className="flex items-center gap-1.5 text-primary font-black text-sm uppercase tracking-wider"><Sparkles className="w-4 h-4" /> Parçalı Sepet</div>
                    <h3 className="text-2xl font-black text-foreground tracking-tight">Kusursuz Tasarruf</h3>
                </div>
                <div className="ml-auto bg-green-100 text-green-700 font-black text-sm px-3 py-1.5 rounded-xl border border-green-200 shadow-sm">Kâr: ₺{split.savedAmount.toFixed(2)}</div>
            </div>

            <p className="text-sm text-secondary-foreground font-medium mb-5 relative z-10 pr-4">Sepeti en ucuz olduğu marketlere böldük. Birden fazla kargo ücreti ödemenize rağmen <b>tek marketten almaktan daha kârlısınız.</b></p>
            
            <div className="flex items-center justify-between mt-2 relative z-10">
              <div>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-0.5">Toplam Ödenecek</p>
                <p className="text-3xl font-black text-primary leading-none">₺{Number(split.grandTotal).toFixed(2)}</p>
              </div>
              <Button onClick={() => onSelect(split.markets, split.grandTotal, split.breakdown)} className="px-6 py-4 h-auto font-black rounded-xl shadow-lg shadow-primary/30 flex items-center gap-2">Marketlere Aktar <ArrowRight className="w-5 h-5" /></Button>
            </div>
          </div>
        </div>
      </div>
    )}
    <div className="animate-in slide-in-from-bottom-5 duration-500 delay-200 pb-safe">
      <h3 className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-3 px-1">Kendi Seçimim (Tek Market)</h3>
      <div className="space-y-4">
        {results.map((result, index) => {
          const isWinner = index === 0 && (!split || split.savedAmount <= 0);
          return (
            <div key={result.id} className={cn('bg-card rounded-2xl p-5 border-2 transition-all relative', isWinner ? 'border-primary/50 shadow-xl shadow-primary/10 scale-[1.01]' : 'border-border shadow-sm')}>
              {isWinner && <div className="absolute -top-3 right-5 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-full flex items-center gap-1 shadow-md"><Star className="w-3.5 h-3.5 fill-current"/> En Ucuz Tekil Sepet</div>}
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start gap-3.5">
                  <div style={{backgroundColor: result.color}} className={cn('w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-inner mt-1')}>{result.logo}</div>
                  <div>
                    <h3 style={{color: result.textColor}} className={cn('font-black text-lg leading-tight')}>{result.name}</h3>
                    <div className="mt-1.5 flex flex-col items-start gap-1.5">
                      <span className="text-[10px] font-bold text-secondary-foreground bg-secondary px-2 py-0.5 rounded border">Kargo: ₺{result.deliveryFee.toFixed(2)}</span>
                      {result.missingItems > 0 && <div className="text-[10px] font-bold text-destructive-foreground bg-destructive/80 p-2 rounded-lg border border-destructive/20 mt-1 max-w-[180px]"><div className="flex items-center gap-1 font-black uppercase mb-1"><AlertTriangle className="w-3 h-3" /> Bu Market'te Yok:</div>{result.missingItemsList.join(', ')}</div>}
                    </div>
                  </div>
                </div>
                <div className="text-right mt-1">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-0.5">Toplam</p>
                  <p className={cn('text-2xl font-black leading-none tracking-tight', isWinner ? 'text-primary' : 'text-foreground')}>₺{Number(result.grandTotal).toFixed(2)}</p>
                </div>
              </div>
              {!result.canDeliver && result.missingItems === 0 ? (
                 <div className="w-full py-3 bg-secondary text-muted-foreground text-xs font-bold rounded-xl text-center border flex items-center justify-center gap-1"><Info className="w-4 h-4"/> Min. Tutar: ₺{result.minOrder}</div>
              ) : !result.canDeliver && result.missingItems > 0 ? (
                 <div className="w-full py-3 bg-destructive/10 text-destructive text-xs font-bold rounded-xl text-center border border-destructive/20 flex items-center justify-center gap-1"><AlertTriangle className="w-4 h-4"/> Hem eksik ürün var hem min. tutar yetersiz</div>
              ) : (
                <Button onClick={() => onSelect([result], result.grandTotal, undefined, result.missingItemsList)} className={cn('w-full py-3.5 h-auto rounded-xl font-black text-sm flex items-center justify-center gap-2', isWinner ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'bg-foreground text-background')}>Market'e Aktar <ArrowRight className="w-4 h-4" /></Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

const CheckoutTransferStep = ({ state, onLinkClick, onFinish }: any) => {
    if (state.status === 'transferring') {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[50vh] p-8 text-center bg-card relative overflow-hidden flex-1 pb-safe">
                <div className="absolute top-0 inset-x-0 h-1 bg-primary/10 overflow-hidden"><div className="h-full bg-primary w-1/2 animate-[ping-pong_1s_ease-in-out_infinite]"></div></div>
                <div className="animate-in zoom-in duration-500 flex flex-col items-center">
                    <div className="relative w-24 h-24 mb-6"><div className="absolute inset-0 border-4 border-primary/10 rounded-full animate-spin border-t-primary"></div><div className="absolute inset-0 flex items-center justify-center"><Network className="w-8 h-8 text-primary animate-pulse"/></div></div>
                    <h3 className="text-2xl font-black text-foreground">Güvenli Bağlantı Kuruluyor</h3><p className="text-muted-foreground font-medium mt-2 max-w-xs">Sepetiniz senkronize ediliyor...</p>
                </div>
            </div>
        );
    }

    // Success state
    return (
        <div className="flex-1 flex flex-col bg-card">
            <div className="p-6 text-center border-b">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner border-4 border-white"><CheckCircle2 className="w-8 h-8 text-green-500" /></div>
                <h3 className="text-2xl font-black text-foreground mb-1">Alışveriş Listeleriniz Hazır!</h3>
                <p className="text-muted-foreground text-sm font-medium max-w-lg mx-auto">Her market için en ucuz ürünleri listeledik. İlgili marketin sitesine giderek bu listeyi kullanın ve sepetinizi hızla doldurun.</p>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {state.markets.map((market: Market) => (
                    <div key={market.id} className="bg-background rounded-2xl border p-4">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-base font-black text-foreground">{market.name} Listeniz</h4>
                            <Button onClick={() => onLinkClick(market.id, market.url)} className={cn('h-auto py-2 px-4 rounded-lg font-bold flex items-center gap-2 shadow-md', state.clickedLinks.includes(market.id) ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-primary text-primary-foreground')}>
                                {state.clickedLinks.includes(market.id) ? <Check className="w-4 h-4"/> : <ExternalLink className="w-4 h-4" />} {market.name} Sitesine Git
                            </Button>
                        </div>
                        <div className="space-y-2">
                            {state.breakdown && state.breakdown[market.id]?.map((item: CartItem) => (
                                <div key={item.product.id} className="flex items-center gap-3 bg-card p-2 rounded-lg border">
                                    <Image src={getImageUrl(item.product.image)} alt={item.product.name} width={40} height={40} className="w-10 h-10 object-contain mix-blend-multiply bg-white rounded-md p-1 border" />
                                    <p className="flex-1 text-sm font-bold text-secondary-foreground leading-tight">{item.product.name}</p>
                                    <div className="text-sm font-black text-primary bg-primary/10 px-3 py-1 rounded-md">x {item.quantity}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                 {state.missingItemsList && state.missingItemsList.length > 0 && (
                    <div className="bg-destructive/10 rounded-2xl border border-destructive/20 p-4">
                        <h4 className="text-base font-black text-destructive-foreground mb-2 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5"/> Bazı Ürünler Eklenemedi
                        </h4>
                        <p className="text-sm font-medium text-destructive-foreground/80 mb-3">Aşağıdaki ürünler hiçbir markette bulunamadığı için listelere eklenemedi:</p>
                        <div className="space-y-2">
                            {state.missingItemsList.map((itemName: string, index: number) => (
                                <div key={index} className="flex items-center gap-3 bg-card/50 p-2 rounded-lg border border-destructive/20">
                                    <p className="flex-1 text-sm font-bold text-destructive-foreground/90 leading-tight">{itemName}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <div className="p-6 border-t pb-safe">
                <Button onClick={onFinish} variant="secondary" className="w-full h-12 text-foreground/80 font-bold rounded-xl">
                    Alışverişi Tamamladım & Kapat
                </Button>
            </div>
        </div>
    );
};
```
---
### Dosya: `src/components/app/Header.tsx`
```tsx
"use client";

import Link from "next/link";
import { useRouter, usePathname } from 'next/navigation';
import { MapPin, TrendingDown, ShoppingBag, ShoppingCart, Activity, Sparkles, Trash2, X, Plus, Minus, Lock, Settings } from "lucide-react";
import { useKilerContext } from "@/context/KilerContext";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";
import { useMemo } from "react";
import Image from "next/image";
import { getImageUrl } from "@/lib/placeholder-images";
import { AddressIcon } from "@/components/app/AddressIcon";

export default function Header() {
  const { user, userProfile, cart, isCartOpen, openCart, closeCart, updateCartQuantity, openCompare, getMinPriceData, clearCart, removeFromCart, addresses, selectedAddressId, selectAddress } = useKilerContext();
  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const router = useRouter();
  const pathname = usePathname();

  const selectedAddress = useMemo(() => addresses.find(a => a.id === selectedAddressId), [addresses, selectedAddressId]);

  const cartNutritionSummary = useMemo(() => {
    let protein = 0, carbs = 0, fat = 0, kcal = 0;
    cart.forEach(item => {
      if (item.product.nutrition) {
         protein += (item.product.nutrition.protein || 0) * item.quantity;
         carbs += (item.product.nutrition.carbs || 0) * item.quantity;
         fat += (item.product.nutrition.fat || 0) * item.quantity;
         kcal += (item.product.nutrition.kcal || 0) * item.quantity;
      }
    });
    return { 
        protein: Math.round(protein),
        carbs: Math.round(carbs),
        fat: Math.round(fat),
        kcal: Math.round(kcal)
    };
  }, [cart]);

  const handleShopNow = () => {
    closeCart();
    if (pathname !== '/') {
      router.push('/');
    }
  };

  const handleProfileNav = () => {
    router.push('/profile');
  };

  return (
    <header className="z-30 bg-card/80 backdrop-blur-xl shadow-sm border-b flex-shrink-0">
      <div className="flex items-center justify-between px-5 py-4 max-w-5xl mx-auto">
        <Link href="/" className="flex items-center gap-3 cursor-pointer hover:scale-[1.02] transition-transform select-none" aria-label="Makul Market anasayfa">
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shadow-lg relative",
            "bg-gradient-to-br from-primary to-green-800 shadow-primary/30"
          )}>
            <TrendingDown className="w-6 h-6 text-primary-foreground" />
            <div className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-background"></span>
            </div>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black text-foreground tracking-tighter leading-none">
              <span className="text-primary">Makul</span> Market
            </h1>
            <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mt-0.5">
              Fiyatları Kıyasla, Kâr Et
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-4">
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center bg-card/50 backdrop-blur-md rounded-full shadow-sm border px-3 py-1.5 cursor-pointer hover:bg-secondary transition-colors select-none h-auto">
                <MapPin className="w-4 h-4 text-primary mr-1.5" />
                <span className="text-xs font-bold text-secondary-foreground truncate max-w-[100px]">
                  {user ? (selectedAddress ? selectedAddress.name : 'Adres Seç') : 'Konum Seç'}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 p-0" align="end">
              {user ? (
                <>
                  <div className="p-2">
                    <DropdownMenuLabel className="px-2">Teslimat Adresi</DropdownMenuLabel>
                    
                    {addresses.length > 0 ? (
                      <>
                        <DropdownMenuSeparator />
                        {addresses.map(address => (
                          <DropdownMenuItem key={address.id} onSelect={() => selectAddress(address.id)} className={cn("cursor-pointer", address.id === selectedAddressId && "bg-secondary")}>
                            <AddressIcon icon={address.icon} className="w-4 h-4 mr-2" />
                            <span>{address.name}</span>
                          </DropdownMenuItem>
                        ))}
                      </>
                    ) : (
                      <p className="px-2 py-4 text-center text-xs text-muted-foreground">Henüz kayıtlı adresiniz yok.</p>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  <div className="p-2">
                    <DropdownMenuItem onSelect={handleProfileNav} className="cursor-pointer">
                      <Settings className="w-4 h-4 mr-2" />
                      <span>Adresleri Yönet</span>
                    </DropdownMenuItem>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-4 pb-2 text-center">
                    <Lock className="w-10 h-10 text-primary/30 mx-auto mb-4" />
                    <p className="text-sm font-bold text-foreground mb-1">Adresleri Yönetin</p>
                    <p className="text-xs text-muted-foreground mb-4">Adreslerinizi görmek ve teslimat seçimi yapmak için lütfen giriş yapın.</p>
                  </div>
                   <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onSelect={handleProfileNav}
                    className="m-2 h-9 justify-center cursor-pointer bg-primary text-primary-foreground font-bold focus:bg-primary/90 focus:text-primary-foreground">
                      Giriş Yap & Kayıt Ol
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover open={isCartOpen} onOpenChange={(open) => !open && closeCart()}>
            <PopoverTrigger asChild>
               <Button onClick={openCart} size="icon" variant="outline" className="relative rounded-full h-11 w-11 border-border/80 shadow-sm">
                <ShoppingBag className="w-5 h-5 text-foreground/80"/>
                {cartTotalItems > 0 && <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-background font-black animate-in zoom-in duration-300">{cartTotalItems}</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[calc(100vw-32px)] sm:w-96 p-0 mr-4 mt-2 rounded-3xl" align="end">
              <div className="flex flex-col max-h-[70dvh]">
                 <div className="p-6 flex flex-row items-center justify-between border-b">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                        <ShoppingCart className="w-5 h-5 text-primary"/>
                        </div>
                        <div>
                        <h3 className="font-black text-xl leading-none">Sepetim</h3>
                        <p className="text-xs font-bold text-muted-foreground mt-1">{cartTotalItems} ürün eklendi</p>
                        </div>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-5">
                {cart.length === 0 ? (
                    <div className="text-center py-10 flex flex-col items-center justify-center h-full">
                    <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mb-6"><ShoppingBag className="w-10 h-10 text-primary/20" /></div>
                    <h3 className="text-xl font-black text-foreground mb-2">Sepetiniz Bomboş!</h3>
                    <p className="text-sm text-muted-foreground mb-8 max-w-[250px]">En uygun fiyatlı ürünleri keşfetmek için markete dönün.</p>
                    <Button onClick={handleShopNow} className="px-8 py-4 h-auto rounded-2xl font-black text-lg">Alışverişe Başla</Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                    <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex flex-col gap-3 shadow-sm">
                        <div className="flex items-center gap-2 text-primary/80"><Activity className="w-5 h-5" /><span className="font-black text-sm">Sepet Toplam Besin Değerleri</span></div>
                        <div className="flex justify-around text-center">
                            <div><p className="text-primary font-black text-lg">{cartNutritionSummary.kcal}</p><p className="text-xs uppercase text-primary/60 font-bold">Kcal</p></div>
                            <div><p className="text-primary font-black text-lg">{cartNutritionSummary.protein}g</p><p className="text-xs uppercase text-primary/60 font-bold">Protein</p></div>
                            <div><p className="text-primary font-black text-lg">{cartNutritionSummary.carbs}g</p><p className="text-xs uppercase text-primary/60 font-bold">Karbonhidrat</p></div>
                            <div><p className="text-primary font-black text-lg">{cartNutritionSummary.fat}g</p><p className="text-xs uppercase text-primary/60 font-bold">Yağ</p></div>
                        </div>
                    </div>
                    <div className="space-y-3">
                        {cart.map(item => {
                        const { price } = getMinPriceData(item.product.id);
                        return (
                            <div key={item.product.id} className="flex gap-3 bg-card p-3 rounded-2xl shadow-sm border items-center">
                            <div className="w-16 h-16 bg-secondary rounded-xl p-1 flex-shrink-0 border"><Image src={getImageUrl(item.product.image)} alt={item.product.name} width={64} height={64} className="w-full h-full object-contain mix-blend-multiply" /></div>
                            <div className="flex-1 pr-2"><h4 className="text-sm font-bold text-foreground leading-tight">{item.product.name}</h4><div className="text-primary font-black text-base">₺{price.toFixed(2)}</div></div>
                            <div className="flex items-center bg-secondary rounded-xl border p-0.5">
                                <Button onClick={() => updateCartQuantity(item.product.id, -1)} size="icon" variant="ghost" className="h-8 w-8 rounded-lg disabled:opacity-50" disabled={item.quantity <= 1}>
                                <Minus className="w-4 h-4" />
                                </Button>
                                <span className="font-black text-sm w-6 text-center">{item.quantity}</span>
                                <Button onClick={() => updateCartQuantity(item.product.id, 1)} size="icon" variant="ghost" className="h-8 w-8 rounded-lg"><Plus className="w-4 h-4" /></Button>
                            </div>
                            <Button onClick={() => removeFromCart(item.product.id)} size="icon" variant="ghost" className="h-9 w-9 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                                <Trash2 className="w-4 h-4" />
                            </Button>
                            </div>
                        );
                        })}
                    </div>
                    </div>
                )}
                </div>

                {cart.length > 0 && (
                <div className="p-5 bg-card border-t pb-safe shadow-[0_-10px_20px_rgba(0,0,0,0.02)] z-10">
                    <div className="flex gap-2">
                    <Button onClick={() => { closeCart(); openCompare(); }} className="w-full h-16 text-lg font-black rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-primary/30">Piyasa Fiyatlarını Analiz Et <Sparkles className="w-5 h-5" /></Button>
                    <Button onClick={clearCart} size="icon" variant="outline" className="h-16 w-16 text-destructive rounded-2xl flex-shrink-0 shadow-sm"><Trash2 className="w-6 h-6"/></Button>
                    </div>
                </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </header>
  );
}
```
---
### Dosya: `src/components/app/MarketView.tsx`
```tsx
"use client";

import { useMemo, useState } from 'react';
import { Search, Filter, Megaphone } from 'lucide-react';
import { useFilteredProducts } from '@/lib/hooks';
import ProductCard from './ProductCard';
import type { Product, MarketCategory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useKilerContext } from '@/context/KilerContext';

interface MarketViewProps {
  products: Product[];
  categories: MarketCategory[];
  searchQuery: string;
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

export default function MarketView({ products, categories, searchQuery, activeCategory, onCategoryChange }: MarketViewProps) {
  const [marketSort, setMarketSort] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  
  const { getMinPriceData } = useKilerContext();

  const filteredProducts = useFilteredProducts(products, searchQuery, activeCategory, marketSort, getMinPriceData, categories);
  
  const activeCategoryName = useMemo(() => {
    if (searchQuery) return `Arama Sonuçları: "${searchQuery}"`;
    const category = categories.find(c => c.id === activeCategory);
    return category ? category.name : "Tüm Ürünler";
  }, [searchQuery, activeCategory, categories]);

  return (
    <div className="flex flex-col md:flex-row h-full">
      <div className="w-full md:w-64 flex-shrink-0 md:sticky md:top-0 z-20 bg-background pt-2 md:h-full md:max-h-full md:overflow-y-auto md:border-r border-border/60">
        <div className="px-5 mt-4 mb-2">
          <h3 className="text-xs font-black text-secondary-foreground uppercase tracking-widest mb-3 hidden md:block">Kategoriler</h3>
          <div className="flex overflow-x-auto -mx-5 px-5 md:mx-0 md:px-0 gap-2 md:flex-col no-scrollbar pb-2 select-none">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => onCategoryChange(cat.id)}
                className={cn(
                  'flex items-center gap-3 flex-shrink-0 md:w-full px-4 py-2.5 rounded-xl transition-all duration-300 font-bold text-sm active:scale-95',
                  activeCategory === cat.id ? 'bg-primary text-primary-foreground shadow-md' : 'bg-card text-card-foreground border hover:border-primary/20 hover:bg-primary/5'
                )}
              >
                <span className="text-xl">{cat.icon}</span> {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 p-5">
        {!searchQuery && activeCategory === 'all' && (
          <div className="mb-6 bg-gradient-to-r from-amber-400 to-orange-500 rounded-3xl p-5 shadow-lg shadow-orange-500/20 text-white flex items-center justify-between overflow-hidden relative select-none cursor-pointer hover:scale-[1.01] transition-transform">
             <div className="absolute right-0 top-0 opacity-20 transform translate-x-4 -translate-y-4">
               <Megaphone className="w-32 h-32 text-white/50 animate-pulse" />
             </div>
             <div className="relative z-10">
               <span className="bg-white/20 px-2 py-1 rounded-[10px] text-[10px] font-black uppercase tracking-widest mb-2 inline-block shadow-sm">Haftanın Fırsatı</span>
               <h2 className="text-2xl font-black leading-tight mb-1">Temel Gıdada<br/>Dev İndirimler</h2>
               <p className="text-sm font-medium text-amber-50">Marketleri kıyasla, en ucuzunu sepetine at.</p>
             </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-black text-foreground tracking-tight">{activeCategoryName}</h2>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="text-xs font-black text-primary bg-primary/10 px-3 py-2 h-auto rounded-lg flex items-center gap-1.5 uppercase tracking-wide hover:bg-primary/20 hover:text-primary">
                <Filter className="w-3.5 h-3.5" />
                {marketSort === 'default' ? 'Önerilen Sıralama' : marketSort === 'price_asc' ? 'En Düşük Fiyat' : 'En Yüksek Fiyat'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setMarketSort('default')} className={cn(marketSort === 'default' && 'font-bold bg-secondary')}>Önerilen</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMarketSort('price_asc')} className={cn(marketSort === 'price_asc' && 'font-bold bg-secondary')}>En Düşük Fiyat</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMarketSort('price_desc')} className={cn(marketSort === 'price_desc' && 'font-bold bg-secondary')}>En Yüksek Fiyat</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center bg-card rounded-3xl border">
            <Search className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-black text-foreground">Ürün bulunamadı</h3>
            <p className="text-sm text-muted-foreground font-medium mt-1">Lütfen farklı bir kategori veya kelime deneyin.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </div>
    </div>
  );
}
```
---
### Dosya: `src/components/app/NutritionBar.tsx`
```tsx
import { cn } from "@/lib/utils";

type NutritionBarProps = {
  label: string;
  value: number;
  unit: string;
  icon: React.ElementType;
  color: string;
  max: number;
};

export const NutritionBar = ({ label, value, unit, icon: Icon, color, max }: NutritionBarProps) => (
  <div>
    <div className="flex justify-between text-xs font-black text-foreground mb-1">
      <span className="flex items-center gap-1"><Icon className="w-3.5 h-3.5"/> {label}</span>
      <span>{value}{unit}</span>
    </div>
    <div className="w-full bg-secondary rounded-full h-1.5">
        <div 
            className={cn("h-1.5 rounded-full transition-all duration-300 ease-in-out", color)} 
            style={{ width: `${Math.min(100, (value/max)*100)}%` }}
        ></div>
    </div>
  </div>
);
```
---
### Dosya: `src/components/app/ProductCard.tsx`
```tsx
"use client";

import Image from "next/image";
import { Plus, Minus, Heart, Package, Percent, Scale } from "lucide-react";
import { useKilerContext } from "@/context/KilerContext";
import { getImageUrl } from '@/lib/placeholder-images';
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function ProductCard({ product }: { product: Product }) {
  const { cart, addToCart, updateCartQuantity, toggleFavorite, favorites, pantry, flashingProducts, setSelectedProduct, getMinPriceData } = useKilerContext();

  const { price: minPrice, oldPrice } = getMinPriceData(product.id);
  const cartItem = cart.find(c => c.product.id === product.id);
  const unitPrice = minPrice > 0 ? (minPrice / product.baseAmount).toFixed(2) : 0;
  const discountPercent = oldPrice > 0 && oldPrice > minPrice ? Math.round(((oldPrice - minPrice) / oldPrice) * 100) : 0;
  const isFlashing = flashingProducts.includes(product.id);
  const isFav = favorites.includes(product.id);
  const isInPantry = pantry[product.id] !== undefined;

  return (
    <div
      onClick={() => setSelectedProduct(product)}
      className={cn(
        "relative flex flex-col bg-card rounded-3xl border cursor-pointer select-none",
        isFlashing ? 'border-primary/50 shadow-xl shadow-primary/10 scale-[1.02]' : 'border-gray-100 hover:shadow-xl hover:shadow-primary/5',
        "transition-all duration-500 group p-2.5 pb-3"
      )}
    >
      <div className="relative mb-3 bg-gradient-to-b from-gray-50 to-white rounded-2xl p-3 aspect-square flex items-center justify-center">
        <div className="absolute top-2 left-2 flex flex-col gap-1.5 z-10">
          {discountPercent > 0 && (
            <div className="flex items-center gap-0.5 text-[10px] font-black bg-destructive text-destructive-foreground px-1.5 py-1 rounded-md shadow-md shadow-destructive/20">
              <Percent className="w-3 h-3" /> {discountPercent}
            </div>
          )}
          {product.tag && (
            <div className={cn("flex items-center gap-1 text-[9px] font-black uppercase px-1.5 py-1 rounded-md border shadow-sm", product.tagColor)}>
              {product.tag}
            </div>
          )}
        </div>
        
        <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
          <Button
            size="icon"
            variant="ghost"
            onClick={(e) => { e.stopPropagation(); toggleFavorite(product.id); }}
            className="w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white active:scale-90"
          >
            <Heart className={cn("w-4 h-4 transition-colors", isFav ? 'text-destructive fill-destructive' : 'text-slate-300')} />
          </Button>
          {isInPantry && (
             <div className="p-1.5 bg-emerald-100/90 backdrop-blur-sm rounded-full shadow-sm" title="Erzak Dolabında">
               <Package className="w-4 h-4 text-emerald-600" />
             </div>
          )}
        </div>

        <Image
          src={getImageUrl(product.image)}
          alt={product.name}
          width={120}
          height={120}
          className="object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
        />
        
        <div className="absolute -bottom-4 right-2 z-20">
          {cartItem ? (
            <div className="flex items-center bg-primary rounded-xl shadow-lg shadow-primary/30 text-primary-foreground p-0.5 transform transition-transform select-none animate-in zoom-in duration-300" onClick={e => e.stopPropagation()}>
              <Button size="icon" variant="ghost" onClick={() => updateCartQuantity(product.id, -1)} className="w-8 h-8 rounded-lg text-primary-foreground hover:bg-primary/80 active:scale-90"><Minus className="w-4 h-4" /></Button>
              <span className="text-xs font-black w-6 text-center">{cartItem.quantity}</span>
              <Button size="icon" variant="ghost" onClick={() => updateCartQuantity(product.id, 1)} className="w-8 h-8 rounded-lg text-primary-foreground hover:bg-primary/80 active:scale-90"><Plus className="w-4 h-4" /></Button>
            </div>
          ) : (
            <Button
              size="icon"
              onClick={(e) => { e.stopPropagation(); addToCart(product); }}
              className="bg-card text-primary shadow-lg shadow-primary/10 rounded-xl w-12 h-12 hover:bg-primary/10 active:scale-90 transition-all border"
            >
              <Plus className="w-5 h-5 stroke-[3]" />
            </Button>
          )}
        </div>
      </div>

      <div className="px-1.5 flex-1 flex flex-col mt-2">
        <div className="flex items-baseline gap-1.5 mb-1.5">
          <span className="font-black text-lg tracking-tight transition-colors duration-500 text-primary">₺{minPrice.toFixed(2)}</span>
          {oldPrice > 0 && <span className="text-[11px] font-bold text-gray-400 line-through">₺{oldPrice.toFixed(2)}</span>}
        </div>
        <div className="text-xs font-bold text-foreground leading-tight line-clamp-2 mb-2 group-hover:text-primary transition-colors">{product.name}</div>
        
        <div className="mt-auto flex items-center justify-between border-t pt-2">
          <span className="text-[10px] font-black text-secondary-foreground bg-secondary px-1.5 py-0.5 rounded-md">{product.volume}</span>
          {minPrice > 0 && (
            <span className="text-[9px] font-bold text-muted-foreground flex items-center gap-0.5">
              <Scale className="w-3 h-3" /> ₺{unitPrice}/{product.unitType}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
```
---
### Dosya: `src/components/app/ProductDetailModal.tsx`
```tsx
"use client";

import Image from "next/image";
import { X, Heart, Plus, Activity, Beef, Wheat, PlusCircle, CheckCircle2 } from "lucide-react";
import { useKilerContext } from "@/context/KilerContext";
import { getImageUrl } from '@/lib/placeholder-images';
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { NutritionBar } from "@/components/app/NutritionBar";
import { useRouter } from "next/navigation";

export default function ProductDetailModal() {
  const { products, selectedProduct, setSelectedProduct, addToCart, toggleFavorite, favorites, pantry, togglePantry, user, getMinPriceData } = useKilerContext();
  const router = useRouter();

  if (!selectedProduct) return null;

  const { price } = getMinPriceData(selectedProduct.id);
  const isFav = favorites.includes(selectedProduct.id);
  const inPantry = pantry[selectedProduct.id] !== undefined;

  const relatedProducts = products.filter(p => p.category === selectedProduct.category && p.id !== selectedProduct.id).slice(0, 3);
  
  const handleTogglePantry = () => {
    if (!user) {
      setSelectedProduct(null);
      router.push('/profile');
      return;
    }
    togglePantry(selectedProduct.id);
  }

  return (
    <Dialog open={!!selectedProduct} onOpenChange={(isOpen) => !isOpen && setSelectedProduct(null)}>
      <DialogContent className="max-w-md p-0 gap-0 rounded-t-[32px] sm:rounded-[32px] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex-1 overflow-y-auto max-h-[85dvh]">
          <div className="relative h-64 sm:h-80 w-full bg-gray-50 flex items-center justify-center p-6 flex-shrink-0">
            <Image
              src={getImageUrl(selectedProduct.image)}
              alt={selectedProduct.name}
              width={200}
              height={200}
              className="object-contain mix-blend-multiply drop-shadow-xl"
            />
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 bg-white/80 backdrop-blur-md rounded-full hover:bg-white shadow-sm z-10 active:scale-90"
            >
              <X className="w-5 h-5" />
            </Button>
            {selectedProduct.tag && (
              <div className={cn("absolute top-4 left-4 text-[10px] font-black uppercase px-2.5 py-1.5 rounded-lg border shadow-sm", selectedProduct.tagColor)}>
                {selectedProduct.tag}
              </div>
            )}
          </div>
          
          <div className="p-6">
            <DialogHeader className="mb-4">
              <div className="flex justify-between items-start">
                <div>
                  <DialogTitle className="text-2xl font-black text-foreground leading-tight text-left mb-1">{selectedProduct.name}</DialogTitle>
                  <DialogDescription className="text-xs font-bold text-muted-foreground uppercase tracking-widest text-left">{selectedProduct.category}</DialogDescription>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => toggleFavorite(selectedProduct.id)}
                  className="w-12 h-12 bg-secondary rounded-full hover:bg-destructive/10 flex-shrink-0"
                >
                  <Heart className={cn("w-6 h-6 transition-colors", isFav ? 'text-destructive fill-destructive' : 'text-slate-300')} />
                </Button>
              </div>
            </DialogHeader>
            
            <p className="text-sm font-medium text-secondary-foreground leading-relaxed mb-6">{selectedProduct.description || 'Bu ürün için henüz detaylı bir açıklama girilmemiştir.'}</p>
            
            <Button
              onClick={handleTogglePantry}
              variant={inPantry ? 'outline' : 'default'}
              className={cn(
                'w-full py-3 mb-6 h-auto rounded-xl font-bold text-sm border-2 transition-all active:scale-95 select-none',
                inPantry ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-secondary border-border text-secondary-foreground hover:border-primary'
              )}
            >
              {inPantry ? <CheckCircle2 className="w-5 h-5 mr-2"/> : <PlusCircle className="w-5 h-5 mr-2"/>}
              {inPantry ? 'Erzak Dolabında' : 'Erzak Dolabına Ekle (Evde Var)'}
            </Button>

            {selectedProduct.nutrition && (
              <div className="mb-6">
                <h4 className="text-xs font-black text-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5"><Activity className="w-4 h-4 text-destructive"/> Besin Değerleri <span className="text-muted-foreground normal-case tracking-normal">(1 Paket İçin)</span></h4>
                <div className="space-y-3">
                  <NutritionBar label="Protein" value={selectedProduct.nutrition.protein} unit="g" icon={Beef} color="bg-blue-500" max={50} />
                  <NutritionBar label="Karbonhidrat" value={selectedProduct.nutrition.carbs} unit="g" icon={Wheat} color="bg-amber-500" max={250} />
                </div>
              </div>
            )}

            {relatedProducts.length > 0 && (
              <div className="mb-6">
                <h4 className="text-xs font-black text-foreground uppercase tracking-widest mb-3">Bunlar da İlgini Çekebilir</h4>
                <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2 select-none">
                  {relatedProducts.map(simProd => (
                    <div key={simProd.id} onClick={() => setSelectedProduct(simProd)} className="w-24 flex-shrink-0 cursor-pointer group active:scale-95 transition-transform">
                      <div className="bg-secondary rounded-xl p-2 mb-2 border group-hover:border-primary/20 transition-colors">
                        <Image src={getImageUrl(simProd.image)} alt={simProd.name} width={80} height={80} className="w-full aspect-square object-contain mix-blend-multiply" />
                      </div>
                      <p className="text-[10px] font-bold text-secondary-foreground line-clamp-2 leading-tight">{simProd.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="p-5 bg-card border-t pb-safe flex-shrink-0 z-10 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">En Uygun Fiyat</p>
            <p className="text-3xl font-black text-primary leading-none">₺{price.toFixed(2)}</p>
          </div>
          <Button onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }} className="h-14 px-8 text-base font-black rounded-2xl shadow-xl shadow-primary/30 flex-1">
            <Plus className="w-5 h-5 mr-2" /> Sepete Ekle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```
---
### Dosya: `src/components/app/ProfileView.tsx`
```tsx
"use client";

import { useState } from 'react';
import { useKilerContext } from '@/context/KilerContext';
import { User, Gift, Trophy, LogOut, Loader2, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { OrdersView } from './profile/OrdersView';
import { PantryView } from './profile/PantryView';
import { FavoritesView } from './profile/FavoritesView';
import { AddressesView } from './profile/AddressesView';
import { ProfileButton } from './profile/ProfileButton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SignUpForm } from '../auth/SignUpForm';
import { LoginForm } from '../auth/LoginForm';
import Link from 'next/link';

export default function ProfileView() {
  const { user, userProfile, isUserLoading, signOut, chefScore, orders, addresses, addAddress, deleteAddress } = useKilerContext();
  const [profileView, setProfileView] = useState<'main' | 'orders' | 'pantry' | 'favorites' | 'addresses'>('main');

  let userLevel = 1, levelTitle = 'Çırak Şef', nextTarget = 200;
  if (chefScore >= 1000) { userLevel = 4; levelTitle = 'Efsanevi Şef'; nextTarget = chefScore; }
  else if (chefScore >= 500) { userLevel = 3; levelTitle = 'Master Şef'; nextTarget = 1000; }
  else if (chefScore >= 200) { userLevel = 2; levelTitle = 'Usta Şef'; nextTarget = 500; }
  const progressPercent = chefScore >= nextTarget ? 100 : (chefScore / nextTarget) * 100;
  
  if (isUserLoading) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="mt-4 text-muted-foreground font-medium">Yükleniyor...</p>
      </div>
    )
  }

  if (user && userProfile) {
    switch (profileView) {
      case 'orders':
        return <OrdersView onBack={() => setProfileView('main')} orders={orders} onShopClick={() => setProfileView('main')} />;
      case 'pantry':
        return <PantryView onBack={() => setProfileView('main')} />;
      case 'favorites':
        return <FavoritesView onBack={() => setProfileView('main')} />;
      case 'addresses':
        return <AddressesView onBack={() => setProfileView('main')} addresses={addresses} onAdd={addAddress} onDelete={deleteAddress} />;
      default:
        // fall through to main view
    }
  }

  return (
    <div className="p-6 flex flex-col items-center">
      {!user ? (
        <div className="w-full max-w-sm flex flex-col items-center text-center py-10">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Giriş Yap</TabsTrigger>
              <TabsTrigger value="signup">Hesap Oluştur</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <LoginForm />
            </TabsContent>
            <TabsContent value="signup">
              <SignUpForm />
            </TabsContent>
          </Tabs>
        </div>
      ) : user && userProfile ? (
        <div className="w-full max-w-sm flex flex-col items-center">
          <div className="w-24 h-24 bg-gradient-to-tr from-primary/10 to-accent/10 rounded-full flex items-center justify-center mb-4 shadow-md border-4 border-white relative">
            <User className="w-10 h-10 text-primary" />
            <div className="absolute -bottom-2 -right-2 bg-accent text-accent-foreground text-[10px] font-black px-2 py-1 rounded-lg border-2 border-white shadow-sm flex items-center gap-1"><Trophy className="w-3 h-3"/> {levelTitle}</div>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-foreground">{userProfile.firstName} {userProfile.lastName}</h2>
          <p className="text-muted-foreground font-medium mt-1">{userProfile.email}</p>
          {userProfile.phoneNumber && <p className="text-muted-foreground font-medium flex items-center gap-2 mt-1 mb-6"><Phone className="w-3 h-3"/>{userProfile.phoneNumber}</p>}

          <div className="w-full bg-gradient-to-br from-amber-100 to-orange-50 border border-amber-200 rounded-2xl p-4 mb-6 shadow-sm relative overflow-hidden">
            <div className="absolute right-0 top-0 opacity-10 transform translate-x-2 -translate-y-2 pointer-events-none"><Gift className="w-24 h-24 text-orange-500"/></div>
            <div className="relative z-10">
              <h4 className="text-sm font-black text-orange-900 flex items-center gap-1.5 mb-2"><Gift className="w-4 h-4"/> Ödüllerim</h4>
              <Progress value={progressPercent} className="h-2 mb-3" />
              <p className="text-[10px] font-bold text-orange-800">Sonraki seviye için {Math.max(0, nextTarget - chefScore)} XP daha toplayın!</p>
            </div>
          </div>
          
          <ProfileButton setProfileView={setProfileView} />
          
          <Button onClick={signOut} variant="ghost" className="mt-8 w-full py-4 h-auto bg-destructive/10 text-destructive rounded-2xl font-black text-sm border border-destructive/20 hover:bg-destructive/20 hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2"/> Çıkış Yap
          </Button>

          <div className="w-full mt-8 pt-6 border-t">
              <p className="text-center text-xs text-muted-foreground">
                  <Link href="/gizlilik-politikasi" className="underline hover:text-primary">Gizlilik Politikası</Link> • <Link href="/uyelik-sozlesmesi" className="underline hover:text-primary">Üyelik Sözleşmesi</Link> • <Link href="/cerez-politikasi" className="underline hover:text-primary">Çerez Politikası</Link>
              </p>
          </div>
        </div>
      ) : (
         <div className="p-6 flex flex-col items-center justify-center min-h-[50vh]">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="mt-4 text-muted-foreground font-medium">Profiliniz yükleniyor...</p>
          </div>
      )}
    </div>
  );
}
```
---
### Dosya: `src/components/app/RecipeCard.tsx`
```tsx
"use client";

import Image from "next/image";
import { Timer, Users, Trophy, Sparkles } from "lucide-react";
import { useKilerContext } from "@/context/KilerContext";
import { getSafeProduct } from "@/lib/data";
import { getImageUrl } from "@/lib/placeholder-images";
import type { Recipe } from "@/lib/types";
import { Button } from "@/components/ui/button";

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { setSelectedRecipe, products } = useKilerContext();
  const isAI = recipe.id.startsWith('ai-');
  
  return (
    <div className="bg-card rounded-[32px] shadow-sm border overflow-hidden hover:shadow-xl hover:shadow-primary/5 transition-all group flex flex-col">
      <div className="relative h-64 w-full overflow-hidden cursor-pointer" onClick={() => setSelectedRecipe(recipe)}>
        <Image 
          src={getImageUrl(recipe.image)} 
          alt={recipe.title} 
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
        
        {isAI && 
          <div className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-black px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-lg">
            <Sparkles className="w-3.5 h-3.5" /> Yapay Zeka
          </div>
        }
        
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
          <div className="flex gap-2">
            {recipe.prepTime && <span className="bg-white/20 backdrop-blur-md text-white text-xs font-black px-3 py-1.5 rounded-xl flex items-center gap-1.5"><Timer className="w-4 h-4"/> {recipe.prepTime}</span>}
            {recipe.baseServings && <span className="bg-white/20 backdrop-blur-md text-white text-xs font-black px-3 py-1.5 rounded-xl flex items-center gap-1.5"><Users className="w-4 h-4"/> {recipe.baseServings} Kişilik</span>}
          </div>
          <div className="bg-accent text-accent-foreground text-xs font-black px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-lg">
            <Trophy className="w-3.5 h-3.5" /> +{recipe.xpReward} XP
          </div>
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-1">
        <h4 
          className="text-2xl font-black text-foreground leading-tight mb-2 group-hover:text-primary transition-colors cursor-pointer" 
          onClick={() => setSelectedRecipe(recipe)}
        >
          {recipe.title}
        </h4>
        <p className="text-sm text-muted-foreground font-medium mb-6 line-clamp-2">{recipe.description}</p>
        
        <div className="mt-auto pt-5 border-t flex items-center justify-between">
          <div className="flex -space-x-3">
            {recipe.ingredients.slice(0,3).map((ing, i) => {
              const prod = getSafeProduct(products, ing.productId);
              return (
                <div key={i} className="w-10 h-10 rounded-full bg-white border-2 border-white shadow-sm overflow-hidden p-1">
                  <Image 
                    src={getImageUrl(prod.image)} 
                    width={40} height={40}
                    alt={prod.name}
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </div>
              )
            })}
            {recipe.ingredients.length > 3 && (
              <div className="w-10 h-10 rounded-full bg-secondary border-2 border-white flex items-center justify-center text-xs font-black text-secondary-foreground">
                +{recipe.ingredients.length - 3}
              </div>
            )}
          </div>
          
          <Button onClick={() => setSelectedRecipe(recipe)} className="px-5 py-3 h-auto text-sm font-black rounded-xl shadow-md">
            Tarifi İncele
          </Button>
        </div>
      </div>
    </div>
  );
}
```
---
### Dosya: `src/components/app/RecipeDetailModal.tsx`
```tsx
"use client";

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { X, Plus, Minus, Check, Clock, CookingPot, Users, ShoppingBag, Box, CheckCircle2, Repeat, Trophy, Activity, Beef, Wheat, ArrowRight, ChefHat } from 'lucide-react';
import { useKilerContext } from '@/context/KilerContext';
import { getSafeProduct, formatAmount } from '@/lib/data';
import { getImageUrl } from '@/lib/placeholder-images';
import type { RecipeIngredient } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { NutritionBar } from '@/components/app/NutritionBar';

export default function RecipeDetailModal() {
  const { products, selectedRecipe, setSelectedRecipe, pantry, addToCart, openCart, getMinPriceData } = useKilerContext();
  const [servingsCount, setServingsCount] = useState(1);
  const [recipeSelectedItems, setRecipeSelectedItems] = useState<string[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [swappedIngredients, setSwappedIngredients] = useState<Record<string, string>>({});
  
  useEffect(() => {
    if (selectedRecipe) {
      setServingsCount(selectedRecipe.baseServings);
      const initialSelected: string[] = [];
      selectedRecipe.ingredients.forEach(ing => {
        if (!pantry[ing.productId]) {
          initialSelected.push(ing.productId);
        }
      });
      setRecipeSelectedItems(initialSelected);
      setCompletedSteps([]);
      setSwappedIngredients({});
    }
  }, [selectedRecipe, pantry]);
  
  const handleCloseRecipe = () => {
    setSelectedRecipe(null);
  };
  
  const toggleRecipeIngredient = (currentProductId: string) => {
    setRecipeSelectedItems(prev => prev.includes(currentProductId) ? prev.filter(id => id !== currentProductId) : [...prev, currentProductId]);
  };

  const toggleRecipeStep = (index: number) => {
    setCompletedSteps(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, i]);
  };
  
  const handleSwapIngredient = (originalId: string, substitutes: string[], e: React.MouseEvent) => {
    e.stopPropagation();
    const currentActiveId = swappedIngredients[originalId] || originalId;
    const allOptions = [originalId, ...substitutes];
    const currentIndex = allOptions.indexOf(currentActiveId);
    const nextIndex = (currentIndex + 1) % allOptions.length;
    const newIdToUse = allOptions[nextIndex];

    setSwappedIngredients(prev => ({ ...prev, [originalId]: newIdToUse }));
    setRecipeSelectedItems(prev => {
      const isSelected = prev.includes(currentActiveId);
      let newSelection = prev.filter(id => id !== currentActiveId);
      if (isSelected && !pantry[newIdToUse]) {
         newSelection.push(newIdToUse);
      }
      return newSelection;
    });
  };

  const addSmartRecipeToCart = () => {
    if (!selectedRecipe || recipeSelectedItems.length === 0) return;
    const multiplier = Math.max(0.1, servingsCount / (selectedRecipe.baseServings || 1));
    selectedRecipe.ingredients.forEach(ing => {
      const activeProductId = swappedIngredients[ing.productId] || ing.productId;
      if (recipeSelectedItems.includes(activeProductId)) {
        const activeProduct = getSafeProduct(products, activeProductId);
        const totalNeeded = ing.reqAmount * multiplier;
        const packagesToBuy = Math.max(1, Math.ceil(totalNeeded / activeProduct.baseAmount));
        addToCart(activeProduct, packagesToBuy);
      }
    });
    handleCloseRecipe();
    openCart();
  };

  const recipeModalTotal = useMemo(() => {
    if (!selectedRecipe) return 0;
    const multiplier = Math.max(0.1, servingsCount / (selectedRecipe.baseServings || 1));
    const sum = selectedRecipe.ingredients.reduce((acc, ing) => {
        const activeProductId = swappedIngredients[ing.productId] || ing.productId;
        if (!recipeSelectedItems.includes(activeProductId)) return acc;
        const activeProduct = getSafeProduct(products, activeProductId);
        const totalNeeded = ing.reqAmount * multiplier;
        const packagesToBuy = Math.max(1, Math.ceil(totalNeeded / activeProduct.baseAmount));
        const { price } = getMinPriceData(activeProductId);
        return acc + (price * packagesToBuy);
    }, 0);
    return Number(sum.toFixed(2));
  }, [selectedRecipe, products, recipeSelectedItems, getMinPriceData, servingsCount, swappedIngredients]);

  const recipeMacrosPerServing = useMemo(() => {
    if (!selectedRecipe) return null;
    let totalProtein = 0, totalCarbs = 0;
    selectedRecipe.ingredients.forEach(ing => {
      const activeProductId = swappedIngredients[ing.productId] || ing.productId;
      const activeProduct = getSafeProduct(products, activeProductId);
      const ratio = ing.reqAmount / activeProduct.baseAmount; 
      if(activeProduct.nutrition) {
        totalProtein += activeProduct.nutrition.protein * ratio;
        totalCarbs += activeProduct.nutrition.carbs * ratio;
      }
    });
    const servings = selectedRecipe.baseServings || 1;
    return {
      protein: Math.max(0, Math.round(totalProtein / servings) || 0),
      carbs: Math.max(0, Math.round(totalCarbs / servings) || 0)
    };
  }, [selectedRecipe, products, swappedIngredients]);


  if (!selectedRecipe) return null;

  return (
    <Dialog open={!!selectedRecipe} onOpenChange={(isOpen) => !isOpen && handleCloseRecipe()}>
      <DialogContent className="max-w-2xl p-0 gap-0 rounded-t-[32px] sm:rounded-[32px] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex-1 overflow-y-auto max-h-[85dvh]">
          <div className="relative h-64 sm:h-80 w-full flex-shrink-0">
            <Image src={getImageUrl(selectedRecipe.image)} alt={selectedRecipe.title} fill className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-white via-slate-900/20 to-slate-900/40"></div>
            <Button size="icon" variant="ghost" onClick={handleCloseRecipe} className="absolute top-5 right-5 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/40 z-50 active:scale-90"><X className="w-5 h-5" /></Button>
          </div>
          <div className="px-6 relative -mt-8 bg-white rounded-t-[32px] pt-8 z-10">
            <DialogHeader>
              <div className="flex gap-2 mb-3">
                <span className="bg-primary text-primary-foreground text-xs font-black px-3 py-1.5 rounded-lg uppercase tracking-wide shadow-lg shadow-primary/20">{selectedRecipe.category}</span>
                <span className="bg-accent text-accent-foreground text-xs font-black px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-lg shadow-accent/20"><Trophy className="w-3.5 h-3.5"/> +{selectedRecipe.xpReward} XP</span>
              </div>
              <DialogTitle className="text-3xl font-black text-foreground leading-tight text-left">{selectedRecipe.title}</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground font-medium text-left pt-2">{selectedRecipe.description}</DialogDescription>
            </DialogHeader>
            
            <div className="flex items-center justify-between py-4 border-y my-6">
              <div className="text-center px-4 border-r flex-1"><Clock className="w-5 h-5 text-muted-foreground mx-auto mb-1" /><p className="text-xs font-bold text-muted-foreground uppercase">Hazırlama</p><p className="text-sm font-black text-foreground">{selectedRecipe.prepTime || '-'}</p></div>
              <div className="text-center px-4 border-r flex-1"><CookingPot className="w-5 h-5 text-muted-foreground mx-auto mb-1" /><p className="text-xs font-bold text-muted-foreground uppercase">Pişirme</p><p className="text-sm font-black text-foreground">{selectedRecipe.cookTime || '-'}</p></div>
              <div className="text-center px-4 flex-1 flex flex-col items-center justify-center">
                <Users className="w-5 h-5 text-muted-foreground mx-auto mb-1" /><p className="text-xs font-bold text-muted-foreground uppercase mb-1">Porsiyon</p>
                <div className="flex items-center bg-secondary rounded-lg p-0.5 select-none">
                  <Button size="icon" variant="ghost" onClick={() => setServingsCount(Math.max(1, servingsCount - 1))} className="w-6 h-6 rounded-md"><Minus className="w-3.5 h-3.5"/></Button>
                  <span className="text-sm font-black text-foreground w-6 text-center">{servingsCount}</span>
                  <Button size="icon" variant="ghost" onClick={() => setServingsCount(servingsCount + 1)} className="w-6 h-6 rounded-md"><Plus className="w-3.5 h-3.5"/></Button>
                </div>
              </div>
            </div>
            {recipeMacrosPerServing && (
              <div className="mb-8">
                  <h4 className="text-xs font-black text-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5"><Activity className="w-4 h-4 text-destructive"/> Diyetisyen Analizi <span className="text-muted-foreground normal-case tracking-normal">(1 Porsiyon İçin)</span></h4>
                  <div className="space-y-3">
                    <NutritionBar label="Protein" value={recipeMacrosPerServing.protein} unit="g" icon={Beef} color="bg-blue-500" max={50} />
                    <NutritionBar label="Karbonhidrat" value={recipeMacrosPerServing.carbs} unit="g" icon={Wheat} color="bg-amber-500" max={250} />
                  </div>
              </div>
            )}
          </div>
          <div className="px-6 pb-8">
            <section className="mb-8">
              <h4 className="text-xl font-black text-foreground mb-5 flex items-center gap-2"><ChefHat className="w-6 h-6 text-primary"/> Adım Adım Nasıl Yapılır?</h4>
              <div className="space-y-3">
                {selectedRecipe.steps.map((step, idx) => (
                  <div key={idx} onClick={() => toggleRecipeStep(idx)} className={cn('flex gap-4 items-start p-4 rounded-2xl border cursor-pointer transition-all active:scale-[0.99] select-none', completedSteps.includes(idx) ? 'bg-secondary border-transparent opacity-60' : 'bg-card border-gray-100 shadow-sm hover:border-primary/20')}>
                    <div className={cn('w-8 h-8 rounded-full font-black text-sm flex items-center justify-center flex-shrink-0 shadow-md transition-colors', completedSteps.includes(idx) ? 'bg-emerald-500 text-white' : 'bg-primary text-primary-foreground')}>
                      {completedSteps.includes(idx) ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
                    </div>
                    <p className={cn('text-sm leading-relaxed transition-all', completedSteps.includes(idx) ? 'text-muted-foreground line-through' : 'text-secondary-foreground font-medium')}>{step}</p>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h4 className="text-lg font-black text-foreground mb-4 flex items-center gap-2"><ShoppingBag className="w-5 h-5 text-primary"/> Malzeme Listesi</h4>
              <div className="bg-emerald-50 border border-emerald-200/50 p-4 rounded-2xl flex gap-3 items-start mb-4">
                <Box className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-black text-emerald-900">Erzak & Porsiyon</h4>
                  <p className="text-xs font-medium text-emerald-700 mt-1 leading-tight">Gramajlar porsiyona göre ayarlandı. Erzak dolabındakiler sepetten çıkarıldı.</p>
                </div>
              </div>
              <div className="space-y-3 select-none">
                {selectedRecipe.ingredients.map((ing, i) => <IngredientItem key={i} ing={ing} isSelected={recipeSelectedItems.includes(swappedIngredients[ing.productId] || ing.productId)} onToggle={toggleRecipeIngredient} servingsCount={servingsCount} baseServings={selectedRecipe.baseServings} swappedId={swappedIngredients[ing.productId]} onSwap={handleSwapIngredient} />)}
              </div>
            </section>
          </div>
        </div>
        <div className="p-5 bg-card border-t pb-safe flex-shrink-0 z-10 flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Eklenecek Tutar</span>
            <span className="text-3xl font-black text-primary leading-none">₺{recipeModalTotal.toFixed(2)}</span>
          </div>
          <Button onClick={addSmartRecipeToCart} disabled={recipeSelectedItems.length === 0} className="h-14 px-6 text-base font-black rounded-2xl shadow-xl shadow-primary/30 flex-1">
            {recipeSelectedItems.length > 0 ? `Sepete At & İlerle` : 'Malzeme Seçin'}
            {recipeSelectedItems.length > 0 && <ArrowRight className="w-5 h-5 ml-2" />}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function IngredientItem({ ing, isSelected, onToggle, servingsCount, baseServings, swappedId, onSwap }: { ing: RecipeIngredient, isSelected: boolean, onToggle: (id: string) => void, servingsCount: number, baseServings: number, swappedId: string | undefined, onSwap: (id: string, subs: string[], e: React.MouseEvent) => void }) {
  const { pantry, getMinPriceData, products } = useKilerContext();
  
  const activeProductId = swappedId || ing.productId;
  const activeProduct = getSafeProduct(products, activeProductId);
  const inPantry = pantry[activeProduct.id];
  
  const multiplier = Math.max(0.1, servingsCount / (baseServings || 1));
  const totalNeededAmount = ing.reqAmount * multiplier;
  const packagesToBuy = Math.max(1, Math.ceil(totalNeededAmount / activeProduct.baseAmount));
  const formattedNeeded = formatAmount(totalNeededAmount, ing.reqUnit);
  const { price } = getMinPriceData(activeProduct.id);
  
  return (
    <div onClick={() => onToggle(activeProduct.id)} className={cn('flex items-center gap-3 p-3 rounded-2xl shadow-sm border transition-all cursor-pointer active:scale-[0.99]', isSelected ? 'bg-card border-primary/20 shadow-md' : 'bg-secondary/50 border-gray-200 opacity-60 grayscale-[30%]')}>
      <div className={cn('w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 transition-colors border-2', isSelected ? 'bg-primary border-primary text-primary-foreground' : 'border-slate-300 bg-card')}>
        {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
      </div>
      <div className="w-14 h-14 rounded-xl bg-white p-1.5 flex-shrink-0 border"><Image src={getImageUrl(activeProduct.image)} alt={activeProduct.name} width={56} height={56} className="w-full h-full object-contain mix-blend-multiply" /></div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className={cn('text-sm font-black leading-tight', isSelected ? 'text-foreground' : 'text-muted-foreground line-through')}>{activeProduct.name}</span>
          {ing.substitutes && ing.substitutes.length > 0 && <Button variant="outline" size="sm" onClick={(e) => onSwap(ing.productId, ing.substitutes!, e)} className="h-auto text-xs px-1.5 py-0.5 rounded gap-1 active:scale-95"><Repeat className="w-3 h-3"/> Değiştir</Button>}
        </div>
        {inPantry ? <div className="text-[10px] font-black text-emerald-600 flex items-center gap-1 mt-1 bg-emerald-100/50 inline-flex px-1.5 py-0.5 rounded"><CheckCircle2 className="w-3 h-3"/> Erzak Dolabında</div> : <div className="text-[11px] font-medium text-muted-foreground mt-0.5">Gereken: <span className="font-bold text-foreground">{formattedNeeded}</span></div>}
      </div>
      <div className="text-right">
        <div className={cn('font-black text-base transition-colors', isSelected ? 'text-primary' : 'text-slate-400')}>₺{(price * packagesToBuy).toFixed(2)}</div>
        <div className="text-[10px] font-bold text-muted-foreground uppercase mt-0.5 text-center bg-secondary rounded px-1">Alınacak: {packagesToBuy} Paket</div>
      </div>
    </div>
  );
}
```
---
### Dosya: `src/components/app/RecipeView.tsx`
```tsx
"use client";

import { useMemo, useState } from 'react';
import { Wand2, Mic, Loader2, CookingPot, Sparkles } from 'lucide-react';
import { useKilerContext } from '@/context/KilerContext';
import RecipeCard from './RecipeCard';
import type { Recipe, RecipeCategory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface RecipeViewProps {
  staticRecipes: Recipe[];
  categories: RecipeCategory[];
}

const RecipeCardSkeleton = () => (
    <div className="bg-card rounded-[32px] shadow-sm border p-6 space-y-4 animate-pulse">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="flex justify-between items-center pt-5 border-t">
            <div className="flex -space-x-3">
                <Skeleton className="w-10 h-10 rounded-full"/>
                <Skeleton className="w-10 h-10 rounded-full"/>
                <Skeleton className="w-10 h-10 rounded-full"/>
            </div>
            <Skeleton className="h-10 w-28 rounded-xl" />
        </div>
    </div>
);


export default function RecipeView({ staticRecipes, categories }: RecipeViewProps) {
  const { generatedRecipes, aiPrompt, setAiPrompt, isListening, isAiGenerating, simulateVoiceTyping, handleGenerateRecipe } = useKilerContext();
  const [activeRecipeCategory, setActiveRecipeCategory] = useState('all');

  const allDisplayRecipes = useMemo(() => [...generatedRecipes, ...staticRecipes], [generatedRecipes, staticRecipes]);

  const filteredRecipes = useMemo(() => {
    return allDisplayRecipes.filter(r => {
      const matchesCategory = activeRecipeCategory === 'all' || r.category === activeRecipeCategory;
      return matchesCategory;
    });
  }, [activeRecipeCategory, allDisplayRecipes]);
  
  return (
    <div>
      <div className="bg-card p-6 rounded-b-[40px] shadow-sm relative overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <span className="text-sm font-black uppercase tracking-wider text-primary">Yapay Zeka Şefiniz</span>
          </div>
          <h2 className="text-3xl font-black mb-2 leading-tight text-foreground">Ne Yemek İstersiniz?</h2>
          <p className="text-muted-foreground text-sm font-medium mb-6 max-w-md">
            Malzemelerinizi yazın veya söyleyin. Size özel tarif ve pazar sepeti oluşturayım.
          </p>

          <div className="relative bg-background rounded-2xl p-2 border shadow-sm">
            <Textarea
               value={aiPrompt}
               onChange={e => setAiPrompt(e.target.value)}
               onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerateRecipe(); }}}
               placeholder="Örn: Evde yumurta ve un var. Tatlı ne yapabilirim?"
               className="w-full bg-transparent text-foreground placeholder:text-muted-foreground text-sm font-medium focus-visible:ring-0 outline-none resize-none h-20 p-3 border-none"
               disabled={isAiGenerating}
            />
            <div className="flex justify-between items-end px-2 pb-1">
              <Button onClick={simulateVoiceTyping} size="icon" variant="ghost" className={cn("rounded-full transition-all active:scale-90 text-muted-foreground", isListening ? 'bg-destructive/10 text-destructive animate-pulse' : 'hover:bg-primary/10 hover:text-primary')} disabled={isAiGenerating}>
                <Mic className="w-5 h-5" />
              </Button>
              <Button onClick={handleGenerateRecipe} disabled={!aiPrompt.trim() || isAiGenerating} className="px-5 py-2.5 h-auto bg-primary text-primary-foreground rounded-full font-black text-sm shadow-lg shadow-primary/30 hover:bg-primary/90 active:scale-95">
                {isAiGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Üretiliyor</> : <><Wand2 className="w-4 h-4 mr-2" /> Tarifi Üret</>}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 mt-4 max-w-5xl mx-auto space-y-8">
        <div>
          <h3 className="text-xl font-black text-foreground mb-4 px-1">Tarif Kategorileri</h3>
          <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2 select-none">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveRecipeCategory(cat.id)}
                className={cn(
                  'flex items-center gap-3 flex-shrink-0 px-4 py-2.5 rounded-xl transition-all duration-300 font-bold text-sm active:scale-95',
                  activeRecipeCategory === cat.id ? 'bg-primary text-primary-foreground shadow-md' : 'bg-card text-card-foreground border hover:border-primary/20 hover:bg-primary/5'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <h3 className="text-xl font-black text-foreground mb-4 flex items-center gap-2 px-1">
            <CookingPot className="w-6 h-6 text-primary" /> Şefin Seçimleri
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            {isAiGenerating && <RecipeCardSkeleton />}
            {filteredRecipes.length > 0 ? (
                filteredRecipes.map(recipe => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))
            ) : !isAiGenerating ? (
              <div className="text-center py-10 opacity-60 md:col-span-2">
                <p className="font-bold text-muted-foreground">Bu kategoriye ait tarif bulunamadı.</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
```
---
### Dosya: `src/components/app/profile/AddressesView.tsx`
```tsx
"use client";

import { useState } from 'react';
import { useKilerContext } from '@/context/KilerContext';
import { ChevronLeft, Trash2, Home, Briefcase, MapPin, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { UserAddress } from '@/lib/types';
import { AddressIcon } from '@/components/app/AddressIcon';

const AddressSchema = z.object({
  name: z.string().min(2, { message: "Adres adı en az 2 karakter olmalıdır." }),
  fullAddress: z.string().min(10, { message: "Tam adres en az 10 karakter olmalıdır." }),
  icon: z.enum(['Home', 'Briefcase', 'MapPin'], { required_error: "Lütfen bir ikon seçin." }),
});

export const AddressesView = ({ onBack, addresses, onAdd, onDelete }: { onBack: () => void, addresses: UserAddress[], onAdd: (address: Omit<UserAddress, 'id'>) => void, onDelete: (id: string) => void }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { selectAddress, selectedAddressId } = useKilerContext();

  const form = useForm<z.infer<typeof AddressSchema>>({
    resolver: zodResolver(AddressSchema),
    defaultValues: { name: "", fullAddress: "", icon: "Home" },
  });

  function onSubmit(values: z.infer<typeof AddressSchema>) {
    onAdd(values);
    setIsFormOpen(false);
    form.reset();
  }
  
  return (
    <div className="animate-in slide-in-from-right duration-300 p-5">
      <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
              <Button onClick={onBack} size="icon" variant="outline" className="rounded-full h-8 w-8"><ChevronLeft className="w-5 h-5"/></Button>
              <h2 className="text-xl font-black text-foreground flex items-center gap-2"><MapPin className="w-6 h-6 text-primary"/> Adreslerim</h2>
          </div>
          <Button onClick={() => setIsFormOpen(true)} className="rounded-full h-8"><Plus className="w-4 h-4 mr-1"/> Ekle</Button>
      </div>
      
      {addresses.length === 0 ? (
        <div className="text-center py-16 flex flex-col items-center bg-card rounded-2xl border">
            <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6"><MapPin className="w-10 h-10 text-primary/30"/></div>
            <h3 className="text-lg font-black text-foreground">Kayıtlı Adresiniz Yok</h3>
            <p className="text-sm text-muted-foreground font-medium mt-1 mb-6 max-w-[200px]">Teslimat adreslerinizi ekleyerek alışverişi hızlandırın.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map(address => (
            <div key={address.id} onClick={() => selectAddress(address.id)} className={cn("p-4 rounded-2xl border-2 flex items-center gap-4 cursor-pointer transition-colors active:scale-[0.98]", selectedAddressId === address.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/20")}>
              <div className={cn("w-10 h-10 flex-shrink-0 rounded-lg flex items-center justify-center", selectedAddressId === address.id ? "text-primary": "text-muted-foreground")}><AddressIcon icon={address.icon} className="w-6 h-6" /></div>
              <div className="flex-1">
                <p className="font-bold text-foreground">{address.name}</p>
                <p className="text-xs text-muted-foreground line-clamp-1">{address.fullAddress}</p>
              </div>
              <Button onClick={(e) => {e.stopPropagation(); onDelete(address.id)}} variant="ghost" size="icon" className="h-8 w-8 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="w-4 h-4"/></Button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni Adres Ekle</DialogTitle>
            <DialogDescription>Teslimat adresinizi girin.</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Adres Başlığı (Örn: Ev, İş)</FormLabel>
                  <FormControl><Input placeholder="Ev" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="fullAddress" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tam Adres</FormLabel>
                  <FormControl><Input placeholder="Caferağa Mah. No:1 D:2, Kadıköy" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="icon" render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>İkon</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex gap-4"
                    >
                      <FormItem>
                        <FormControl>
                           <RadioGroupItem value="Home" className="sr-only" />
                        </FormControl>
                        <Label className={cn(
                            "p-3 rounded-lg border-2 cursor-pointer transition-colors flex items-center justify-center", 
                            field.value === 'Home' ? "border-primary text-primary bg-primary/5" : "hover:border-primary/20"
                        )}>
                            <Home className="h-5 w-5" />
                        </Label>
                      </FormItem>
                       <FormItem>
                        <FormControl>
                           <RadioGroupItem value="Briefcase" className="sr-only" />
                        </FormControl>
                        <Label className={cn(
                            "p-3 rounded-lg border-2 cursor-pointer transition-colors flex items-center justify-center", 
                            field.value === 'Briefcase' ? "border-primary text-primary bg-primary/5" : "hover:border-primary/20"
                        )}>
                            <Briefcase className="h-5 w-5" />
                        </Label>
                      </FormItem>
                      <FormItem>
                        <FormControl>
                           <RadioGroupItem value="MapPin" className="sr-only" />
                        </FormControl>
                        <Label className={cn(
                            "p-3 rounded-lg border-2 cursor-pointer transition-colors flex items-center justify-center", 
                            field.value === 'MapPin' ? "border-primary text-primary bg-primary/5" : "hover:border-primary/20"
                        )}>
                            <MapPin className="h-5 w-5" />
                        </Label>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <DialogFooter>
                <Button type="submit">Adresi Kaydet</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
```
---
### Dosya: `src/components/app/profile/FavoritesView.tsx`
```tsx
"use client";

import { useKilerContext } from '@/context/KilerContext';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { getSafeProduct } from '@/lib/data';
import { getImageUrl } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

export const FavoritesView = ({ onBack }: { onBack: () => void }) => {
    const { products, favorites, toggleFavorite, setSelectedProduct, getMinPriceData } = useKilerContext();
    const router = useRouter();

    return (
        <div className="animate-in slide-in-from-right duration-300 p-5">
            <div className="flex items-center gap-3 mb-6">
              <Button onClick={onBack} size="icon" variant="outline" className="rounded-full h-8 w-8"><ChevronLeft className="w-5 h-5"/></Button>
              <h2 className="text-xl font-black text-foreground flex items-center gap-2"><Heart className="w-6 h-6 text-destructive fill-destructive"/> Favorilerim</h2>
            </div>
            {favorites.length === 0 ? (
                <div className="text-center py-16 flex flex-col items-center bg-card rounded-2xl border">
                    <div className="w-20 h-20 bg-destructive/5 rounded-full flex items-center justify-center mb-6"><Heart className="w-10 h-10 text-destructive/30"/></div>
                    <h3 className="text-lg font-black text-foreground">Favoriniz Yok</h3>
                    <p className="text-sm text-muted-foreground font-medium mt-1 mb-6 max-w-[200px]">Ürünleri favorilere ekleyerek kolayca bulun.</p>
                    <Button onClick={() => router.push('/')} variant="outline">Market'i Keşfet</Button>
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
                {favorites.map(pId => {
                    const product = getSafeProduct(products, pId);
                    if (product.id === 'p_fallback') return null; // Do not render fallback product
                    const { price } = getMinPriceData(product.id);
                    return (
                        <div key={pId} className="relative group bg-card rounded-2xl border p-2 flex flex-col items-center text-center shadow-sm transition-all hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1" >
                            <div className="absolute top-1 right-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button onClick={(e) => { e.stopPropagation(); toggleFavorite(pId); }} size="icon" variant="ghost" className="h-7 w-7 rounded-full bg-white/50 text-destructive hover:bg-white"><Heart className="w-4 h-4 fill-current"/></Button>
                            </div>
                            <div onClick={() => setSelectedProduct(product)} className="w-full cursor-pointer">
                              <div className="w-full aspect-square flex items-center justify-center p-2 bg-secondary rounded-lg">
                                  <Image src={getImageUrl(product.image)} alt={product.name} width={100} height={100} className="max-h-full w-auto object-contain mix-blend-multiply group-hover:scale-110 transition-transform"/>
                              </div>
                              <p className="text-xs font-bold text-foreground leading-tight line-clamp-2 mt-2 h-8 w-full">{product.name}</p>
                              <p className="text-primary font-black text-base mt-1">₺{price.toFixed(2)}</p>
                            </div>
                        </div>
                    );
                })}
                </div>
            )}
        </div>
    );
};
```
---
### Dosya: `src/components/app/profile/OrdersView.tsx`
```tsx
"use client";

import { History, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { getImageUrl } from '@/lib/placeholder-images';

export const OrdersView = ({ onBack, orders, onShopClick }: { onBack: () => void, orders: any[], onShopClick: () => void }) => (
  <div className="animate-in slide-in-from-right duration-300 p-5 space-y-4">
    <div className="flex items-center gap-3 mb-6">
      <Button onClick={onBack} size="icon" variant="outline" className="rounded-full h-8 w-8"><ChevronLeft className="w-5 h-5"/></Button>
      <h2 className="text-xl font-black text-foreground">Sipariş Geçmişim</h2>
    </div>
    {orders.length === 0 ? (
      <div className="text-center py-16 flex flex-col items-center bg-card rounded-2xl border">
        <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6"><History className="w-10 h-10 text-primary/30"/></div>
        <h3 className="text-lg font-black text-foreground">Henüz Siparişiniz Yok</h3>
        <p className="text-sm text-muted-foreground font-medium mt-1 mb-6 max-w-[200px]">Marketten alışveriş yaparak başlayın.</p>
        <Button onClick={onShopClick} variant="outline">Market'e Git</Button>
      </div>
    ) : (
      orders.map(order => (
        <div key={order.id} className="bg-card rounded-2xl p-4 shadow-sm border">
          <div className="flex justify-between items-center border-b pb-3 mb-3">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase">{order.date}</p>
              <p className="text-sm font-black text-foreground">{order.id}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-black text-primary">₺{Number(order.total).toFixed(2)}</p>
              <p className="text-[10px] font-bold text-muted-foreground">{order.markets.join(' & ')}</p>
            </div>
          </div>
          <div className="flex overflow-x-auto gap-2 no-scrollbar">
            {order.items.map((item: any, idx: number) => (
              <div key={idx} className="w-10 h-10 bg-secondary rounded-lg p-1 border flex-shrink-0 relative" title={`${item.quantity}x ${item.product.name}`}>
                <Image src={getImageUrl(item.product.image)} width={40} height={40} alt={item.product.name} className="w-full h-full object-contain mix-blend-multiply" />
                <span className="absolute -bottom-1 -right-1 bg-foreground text-background text-[8px] font-bold px-1 rounded">{item.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      ))
    )}
  </div>
);
```
---
### Dosya: `src/components/app/profile/PantryView.tsx`
```tsx
"use client";

import { useKilerContext } from '@/context/KilerContext';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Package, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { getSafeProduct } from '@/lib/data';
import { getImageUrl } from '@/lib/placeholder-images';

export const PantryView = ({ onBack }: { onBack: () => void }) => {
    const { products, pantry, togglePantry, setSelectedProduct } = useKilerContext();
    const router = useRouter();
    return (
        <div className="animate-in slide-in-from-right duration-300 p-5">
            <div className="flex items-center gap-3 mb-2">
                <Button onClick={onBack} size="icon" variant="outline" className="rounded-full h-8 w-8"><ChevronLeft className="w-5 h-5"/></Button>
                <h2 className="text-xl font-black text-foreground flex items-center gap-2"><Package className="w-6 h-6 text-primary"/> Erzak Dolabım</h2>
            </div>
             <p className="text-xs text-muted-foreground font-medium pl-11 mb-6">CepSepet, burada bulunan ürünleri tarif oluştururken veya sepete eklerken dikkate alır.</p>
            
            {Object.keys(pantry).length === 0 ? (
                 <div className="text-center py-16 flex flex-col items-center bg-card rounded-2xl border">
                    <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6"><Package className="w-10 h-10 text-primary/30"/></div>
                    <h3 className="text-lg font-black text-foreground">Erzak Dolabınız Boş</h3>
                    <p className="text-sm text-muted-foreground font-medium mt-1 mb-6 max-w-[200px]">Evdeki ürünlerinizi ekleyerek daha akıllı tarifler alın.</p>
                    <Button onClick={() => router.push('/')} variant="outline">Market'i Keşfet</Button>
                </div>
            ) : (
                <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
                {Object.entries(pantry).map(([pId, data]) => {
                    const product = getSafeProduct(products, pId);
                    if (product.id === 'p_fallback') return null; // Do not render fallback product
                    return (
                    <div key={pId} className="relative group bg-card rounded-2xl border p-2 flex flex-col items-center text-center shadow-sm transition-all hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1">
                        <div className="absolute top-1 right-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button onClick={(e) => { e.stopPropagation(); togglePantry(pId); }} size="icon" variant="ghost" className="h-7 w-7 rounded-full bg-white/50 text-destructive hover:bg-white"><Trash2 className="w-4 h-4"/></Button>
                        </div>
                        <div onClick={() => setSelectedProduct(product)} className="w-full cursor-pointer">
                          <div className="w-full aspect-square flex items-center justify-center p-2 bg-secondary rounded-lg">
                              <Image src={getImageUrl(product.image)} alt={product.name} width={100} height={100} className="max-h-full w-auto object-contain mix-blend-multiply group-hover:scale-110 transition-transform" />
                          </div>
                          <p className="text-xs font-bold text-foreground leading-tight line-clamp-2 mt-2 h-8 w-full">{product.name}</p>
                          <p className="text-[9px] font-bold text-emerald-600 bg-emerald-50 inline-block px-1.5 py-0.5 rounded mt-1">{data.date}</p>
                        </div>
                    </div>
                    );
                })}
                </div>
            )}
        </div>
    );
};
```
---
### Dosya: `src/components/app/profile/ProfileButton.tsx`
```tsx
"use client";

import { History, Package, Heart, MapPin, ChevronRight } from 'lucide-react';

const ButtonDef = ({ icon: Icon, label, view, onClick }: { icon: React.ElementType, label: string, view: string, onClick: (view: any) => void }) => (
    <button onClick={() => onClick(view)} className="w-full p-4 bg-card rounded-2xl shadow-sm border font-bold text-foreground flex justify-between items-center hover:border-primary/20 transition-colors active:scale-95">
        <span className="flex items-center gap-3"><Icon className="w-5 h-5 text-primary" /> {label}</span> <ChevronRight className="w-5 h-5 text-gray-400"/>
    </button>
);

export const ProfileButton = ({ setProfileView }: { setProfileView: (view: any) => void }) => {
    return (
        <div className="w-full space-y-3">
            <ButtonDef icon={History} label="Sipariş Geçmişi" view="orders" onClick={setProfileView} />
            <ButtonDef icon={Package} label="Erzak Dolabım" view="pantry" onClick={setProfileView} />
            <ButtonDef icon={Heart} label="Favorilerim" view="favorites" onClick={setProfileView} />
            <ButtonDef icon={MapPin} label="Adreslerim" view="addresses" onClick={setProfileView} />
        </div>
    );
};
```
---
### Dosya: `src/components/auth/LoginForm.tsx`
```tsx
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useKilerContext } from "@/context/KilerContext"
import { Loader2, LogIn } from "lucide-react"

const formSchema = z.object({
  email: z.string().email("Geçersiz e-posta adresi."),
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır."),
})

export function LoginForm() {
  const { signInWithEmail, signInWithGoogle, authLoading } = useKilerContext();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  function onSubmit(values: z.infer<typeof formSchema>) {
    signInWithEmail(values.email, values.password)
  }

  return (
    <div className="p-4 pt-6 border rounded-lg bg-card mt-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-posta</FormLabel>
                <FormControl>
                  <Input placeholder="ahmet@posta.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Şifre</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full font-bold" disabled={!!authLoading}>
            {authLoading === 'email' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogIn className="w-4 h-4 mr-2" />}
            Giriş Yap
          </Button>
        </form>
      </Form>
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
            veya
            </span>
        </div>
      </div>
      <Button variant="outline" className="w-full font-bold" onClick={signInWithGoogle} disabled={!!authLoading}>
          {authLoading === 'google' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 
            <svg className="w-4 h-4 mr-2" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path>
              <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path>
              <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path>
              <path fill="#1976D2" d="M43.611 20.083H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C44.592 35.631 48 29.692 48 24c0-1.341-.138-2.65-.389-3.917z"></path>
            </svg>
          }
        Google ile Devam Et
      </Button>
    </div>
  )
}
```
---
### Dosya: `src/components/auth/SignUpForm.tsx`
```tsx
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useKilerContext } from "@/context/KilerContext"
import { Loader2,LogIn } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"

const phoneRegex = new RegExp(
  /^([+]?[\s0-9]+)?(\d{3}|[(]\d{3}[)])?[\s-]?\d{3}[\s-]?\d{4}$/
);

const formSchema = z.object({
  firstName: z.string().min(2, "İsim en az 2 karakter olmalıdır."),
  lastName: z.string().min(2, "Soyisim en az 2 karakter olmalıdır."),
  email: z.string().email("Geçersiz e-posta adresi."),
  phoneNumber: z.string().regex(phoneRegex, 'Geçersiz telefon numarası formatı.'),
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır."),
  terms: z.boolean().refine((val) => val === true, {
    message: "Devam etmek için sözleşmeleri kabul etmelisiniz.",
  }),
})

export function SignUpForm() {
  const { signUpWithEmail, signInWithGoogle, authLoading } = useKilerContext();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      password: "",
      terms: false,
    },
  })

  function onSubmit(values: z.infer<typeof formSchema>) {
    signUpWithEmail(values.email, values.password, values.firstName, values.lastName, values.phoneNumber)
  }

  return (
    <div className="p-4 pt-6 border rounded-lg bg-card mt-4">
       <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex gap-4">
             <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>İsim</FormLabel>
                  <FormControl>
                    <Input placeholder="Ahmet" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Soyisim</FormLabel>
                  <FormControl>
                    <Input placeholder="Yılmaz" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-posta</FormLabel>
                <FormControl>
                  <Input placeholder="ahmet@posta.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefon Numarası</FormLabel>
                <FormControl>
                  <Input placeholder="555 123 4567" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Şifre</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="terms"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md p-4 border bg-background">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel className="text-xs font-normal">
                    <Link href="/uyelik-sozlesmesi" target="_blank" className="underline hover:text-primary">Üyelik Sözleşmesini</Link> ve <Link href="/gizlilik-politikasi" target="_blank" className="underline hover:text-primary">Gizlilik Politikasını</Link> okudum, kabul ediyorum.
                  </FormLabel>
                  <FormMessage />
                </div>
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full font-bold" disabled={!!authLoading}>
             {authLoading === 'email' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogIn className="w-4 h-4 mr-2" />}
            Hesap Oluştur
          </Button>
        </form>
      </Form>
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
            veya
            </span>
        </div>
      </div>
       <Button variant="outline" className="w-full font-bold" onClick={signInWithGoogle} disabled={!!authLoading}>
          {authLoading === 'google' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 
            <svg className="w-4 h-4 mr-2" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path>
              <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path>
              <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path>
              <path fill="#1976D2" d="M43.611 20.083H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C44.592 35.631 48 29.692 48 24c0-1.341-.138-2.65-.389-3.917z"></path>
            </svg>
          }
        Google ile Devam Et
      </Button>
    </div>
  )
}
```
---
### Dosya: `src/components/ui/textarea.tsx`
```tsx
import * as React from 'react';

import {cn} from '@/lib/utils';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  ({className, ...props}, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export {Textarea};
```
---
### Dosya: `src/context/KilerContext.tsx`
```tsx
"use client";

import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  User
} from 'firebase/auth';
import { doc, setDoc, getDoc, collection, addDoc, deleteDoc } from 'firebase/firestore';

import type { CartItem, Product, UserProfile, Pantry, Order, Recipe, PriceMatrix, TransferState, UserAddress } from '@/lib/types';
import { INITIAL_PANTRY, STATIC_RECIPES } from '@/lib/data';
import { useToast } from "@/hooks/use-toast";
import { generateRecipeAction } from '@/app/recipes/actions';
import { usePriceCalculations } from '@/lib/hooks';
import { useAuth, useFirestore, useUser, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { STATIC_PRODUCTS, STATIC_PRICE_MATRIX } from '@/lib/static-data';


interface KilerContextType {
  // Data State
  cart: CartItem[];
  user: User | null;
  userProfile: UserProfile | null;
  isUserLoading: boolean;
  authLoading: false | 'email' | 'google';
  products: Product[];
  pantry: Pantry;
  favorites: string[];
  orders: Order[];
  chefScore: number;
  priceMatrix: PriceMatrix;
  flashingProducts: string[];
  generatedRecipes: Recipe[];
  addresses: UserAddress[];
  selectedAddressId: string | null;

  // Modal/Sheet State
  isCartOpen: boolean;
  isCompareOpen: boolean;
  selectedProduct: Product | null;
  selectedRecipe: Recipe | null;
  
  // AI State
  aiPrompt: string;
  isListening: boolean;
  isAiGenerating: boolean;
  
  // Checkout State
  pendingCheckout: boolean;
  transferState: TransferState;

  // Setters & Handlers
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  togglePantry: (productId: string) => void;
  
  signUpWithEmail: (email: string, password: string, firstName: string, lastName: string, phoneNumber: string) => void;
  signInWithEmail: (email: string, password: string) => void;
  signInWithGoogle: () => void;
  signOut: () => void;

  addAddress: (address: Omit<UserAddress, 'id'>) => void;
  deleteAddress: (id: string) => void;
  selectAddress: (id: string) => void;
  
  openCart: () => void;
  closeCart: () => void;
  openCompare: () => void;
  closeCompare: () => void;
  
  setSelectedProduct: (product: Product | null) => void;
  setSelectedRecipe: (recipe: Recipe | null) => void;
  
  setPendingCheckout: (pending: boolean) => void;
  setTransferState: React.Dispatch<React.SetStateAction<TransferState>>;
  addOrder: (order: Order) => void;
  
  // AI Handlers
  setAiPrompt: (prompt: string) => void;
  simulateVoiceTyping: () => void;
  handleGenerateRecipe: () => void;

  // Price Calculation
  getMinPriceData: (productId: string) => { price: number; oldPrice: number };
}

const KilerContext = createContext<KilerContextType | undefined>(undefined);

export const KilerProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const router = useRouter();

  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading: isAuthLoading } = useUser();

  // Data State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setProfileLoading] = useState<boolean>(true);
  const [authLoading, setAuthLoading] = useState<false | 'email' | 'google'>(false);
  const [pantry, setPantry] = useState<Pantry>(INITIAL_PANTRY);
  const [favorites, setFavorites] = useState<string[]>(['p1', 'p10']);
  const [orders, setOrders] = useState<Order[]>([]);
  const [chefScore, setChefScore] = useState(150);
  const [flashingProducts, setFlashingProducts] = useState<string[]>([]);
  const [generatedRecipes, setGeneratedRecipes] = useState<Recipe[]>([]);
  
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  // Modal/Sheet State
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  // AI State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  
  // Checkout State
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [transferState, setTransferState] = useState<TransferState>({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] });
  
  // --- Canlı Veri Simülasyonu ---
  // Bu bölüm, gerçek bir backend (örn. Scrapling) kurulana kadar canlı veri akışını taklit eder.
  // Gerçek veri motorunuzu kurduğunuzda, bu bölümü silip aşağıdaki "Firestore Data Hooks" bölümünü tekrar aktif hale getirin.
  const products = useMemo(() => STATIC_PRODUCTS, []);
  const priceMatrix: PriceMatrix = useMemo(() => STATIC_PRICE_MATRIX, []);
  const isProductsLoading = false;
  const isPricesLoading = false;
  
  /* --- Firestore Data Hooks (Simülasyon için devre dışı bırakıldı) ---
  // Gelecekte canlı veriye geçmek için bu bölümü aktif edin ve üstteki "Canlı Veri Simülasyonu" bölümünü silin.
  const productsCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'products') : null, [firestore]);
  const pricesCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'prices') : null, [firestore]);

  const { data: productsData, isLoading: isProductsLoading } = useCollection<Product>(productsCollectionRef);
  const { data: pricesData, isLoading: isPricesLoading } = useCollection<any>(pricesCollectionRef);

  const products = useMemo(() => productsData || [], [productsData]);

  const priceMatrix: PriceMatrix = useMemo(() => {
    if (!pricesData) return {};
    return pricesData.reduce((acc, priceDoc) => {
        acc[priceDoc.id] = priceDoc as Omit<typeof priceDoc, 'id'>;
        return acc;
    }, {} as PriceMatrix);
  }, [pricesData]);
  */
  
  const { getMinPriceData } = usePriceCalculations(priceMatrix);

  const addressesCollectionRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'addresses');
  }, [firestore, user]);

  const { data: addressesData, isLoading: areAddressesLoading } = useCollection<UserAddress>(addressesCollectionRef);
  
  const addresses = useMemo(() => addressesData || [], [addressesData]);

  useEffect(() => {
    if (!areAddressesLoading && addresses.length > 0 && !addresses.find(a => a.id === selectedAddressId)) {
      setSelectedAddressId(addresses[0].id);
    } else if (!areAddressesLoading && addresses.length === 0) {
      setSelectedAddressId(null);
    }
  }, [addresses, areAddressesLoading, selectedAddressId]);


  useEffect(() => {
    const isLoading = isAuthLoading || areAddressesLoading;
    if (isLoading) {
      setProfileLoading(true);
      return;
    }
    if (user && firestore) {
      setProfileLoading(true);
      const userDocRef = doc(firestore, 'users', user.uid);
      getDoc(userDocRef).then(docSnap => {
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        } else {
          console.warn("User authenticated, but no profile document found.");
          setUserProfile(null);
        }
      }).catch(error => {
        console.error("Error fetching user profile:", error);
        toast({ variant: 'destructive', title: 'Profil Yüklenemedi', description: 'Kullanıcı bilgilerinizi alırken bir sorun oluştu.' });
        setUserProfile(null);
      }).finally(() => {
        setProfileLoading(false);
      });
    } else {
      setUserProfile(null);
      setProfileLoading(false);
    }
  }, [user, firestore, isAuthLoading, toast, areAddressesLoading]);
  
  const signUpWithEmail = async (email: string, password: string, firstName: string, lastName: string, phoneNumber: string) => {
    if (!auth || !firestore) return;
    setAuthLoading('email');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const newUser = userCredential.user;
      const userProfileData: UserProfile = {
        uid: newUser.uid,
        firstName,
        lastName,
        email: newUser.email!,
        phoneNumber,
      };
      
      const userDocRef = doc(firestore, 'users', newUser.uid);
      setDoc(userDocRef, userProfileData)
        .then(() => {
          setUserProfile(userProfileData);
          toast({ title: 'Hesap Oluşturuldu!', description: 'Makul Market\'e hoş geldiniz!' });
        })
        .catch(() => {
          const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'create',
            requestResourceData: userProfileData,
          });
          errorEmitter.emit('permission-error', permissionError);
          toast({ variant: 'destructive', title: 'Profil oluşturulamadı', description: 'Veritabanına profiliniz kaydedilirken bir hata oluştu.' });
        });

    } catch (error: any) {
      const errorCode = error.code;
      let message = 'Bir hata oluştu.';
      if (errorCode === 'auth/email-already-in-use') {
        message = 'Bu e-posta adresi zaten kullanımda.';
      } else if (errorCode === 'auth/weak-password') {
        message = 'Şifre çok zayıf. Lütfen daha güçlü bir şifre seçin.';
      }
      toast({ variant: 'destructive', title: 'Kayıt Başarısız', description: message });
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (!auth) return;
    setAuthLoading('email');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: 'Giriş Başarılı!' });
      if (pendingCheckout && cart.length > 0) {
        setPendingCheckout(false);
        setTimeout(() => setIsCompareOpen(true), 100);
      }
    } catch (error: any) {
      const message = 'E-posta veya şifre hatalı. Lütfen tekrar deneyin.';
      toast({ variant: 'destructive', title: 'Giriş Başarısız', description: message });
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    if (!auth || !firestore) return;
    setAuthLoading('google');
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userDocRef = doc(firestore, 'users', user.uid);
      const docSnap = await getDoc(userDocRef);

      if (!docSnap.exists()) {
        const [firstName, ...lastNameParts] = user.displayName?.split(' ') || ["", ""];
        const lastName = lastNameParts.join(' ');
        const userProfileData: UserProfile = {
          uid: user.uid,
          firstName: firstName || 'Kullanıcı',
          lastName: lastName || '',
          email: user.email!,
          phoneNumber: user.phoneNumber || '',
        };
        setDoc(userDocRef, userProfileData)
          .then(() => {
            setUserProfile(userProfileData);
          })
          .catch(() => {
            const permissionError = new FirestorePermissionError({
              path: userDocRef.path,
              operation: 'create',
              requestResourceData: userProfileData,
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: 'Profil oluşturulamadı', description: 'Google profiliniz kaydedilirken bir hata oluştu.' });
          });
      }
      toast({ title: 'Giriş Başarılı!', description: `Hoş geldiniz, ${user.displayName}!` });
      if (pendingCheckout && cart.length > 0) {
        setPendingCheckout(false);
        setTimeout(() => setIsCompareOpen(true), 100);
      }
    } catch (error: any) {
      console.error(error);
      const message = 'Google ile giriş yaparken bir sorun oluştu.';
      toast({ variant: 'destructive', title: 'Giriş Başarısız', description: message });
    } finally {
      setAuthLoading(false);
    }
  };

  const signOut = () => {
    if (!auth) return;
    firebaseSignOut(auth).then(() => {
      setCart([]);
      setFavorites([]);
      setOrders([]);
      setGeneratedRecipes([]);
      setUserProfile(null);
      setSelectedAddressId(null);
      toast({ title: 'Çıkış Yapıldı', description: 'Görüşmek üzere!' });
    });
  };

  const addToCart = (product: Product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, { product, quantity }];
    });
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    if (cart.length > 0 && window.confirm('Tüm sepeti silmek istediğinize emin misiniz?')) {
      setCart([]);
    }
  };

  const toggleFavorite = (productId: string) => {
    setFavorites(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const togglePantry = (productId: string) => {
    setPantry(prev => {
      const newPantry = { ...prev };
      if (newPantry[productId]) {
        delete newPantry[productId];
      } else {
        newPantry[productId] = { date: 'Bugün (Manuel)' };
      }
      return newPantry;
    });
  };
  
  const addOrder = (order: Order) => {
    setOrders(prev => [order, ...prev]);
    setPantry(prev => {
      const newPantry = { ...prev };
      order.items.forEach(item => {
        newPantry[item.product.id] = { date: 'Bugün (Alışveriş)' };
      });
      return newPantry;
    });
    setChefScore(prev => prev + 50); // XP for completing order
    setCart([]);
  };

  const addGeneratedRecipe = (recipe: Recipe) => {
    setGeneratedRecipes(prev => [recipe, ...prev]);
  };
  
  const handleGenerateRecipe = async () => {
    if (!aiPrompt.trim() || isAiGenerating) return;

    setIsAiGenerating(true);
    try {
      const pantryProductIds = Object.keys(pantry);
      const productsForAI = products.map(({nutrition, ...rest}) => rest);
      const productsJson = JSON.stringify(productsForAI);

      const newRecipe = await generateRecipeAction({ userPrompt: aiPrompt, pantryProductIds, productsJson });
      addGeneratedRecipe(newRecipe);
      setSelectedRecipe(newRecipe);
      setAiPrompt('');
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: 'Tarif Üretilemedi', description: 'Yapay zeka bir hata ile karşılaştı. Lütfen tekrar deneyin.' });
    } finally {
      setIsAiGenerating(false);
    }
  };
  
  const simulateVoiceTyping = () => {
    setIsListening(true);
    setTimeout(() => {
      setAiPrompt("Evde yumurta, un ve süt var. Canım tatlı çekiyor ne yapabilirim?");
      setIsListening(false);
    }, 2500);
  };

  const addAddress = (address: Omit<UserAddress, 'id'>) => {
    if (!addressesCollectionRef) {
      toast({ variant: 'destructive', title: 'Hata', description: 'Adres eklemek için giriş yapmalısınız.' });
      return;
    }
    addDoc(addressesCollectionRef, address)
      .then(() => {
        toast({ title: 'Başarılı', description: 'Adresiniz eklendi.' });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: addressesCollectionRef.path,
          operation: 'create',
          requestResourceData: address,
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({ variant: 'destructive', title: 'Hata', description: 'Adres eklenirken bir sorun oluştu.' });
      });
  };

  const deleteAddress = (id: string) => {
    if (!addressesCollectionRef) return;
    const addressDocRef = doc(addressesCollectionRef, id);
    deleteDoc(addressDocRef)
      .then(() => {
        toast({ title: 'Başarılı', description: 'Adresiniz silindi.' });
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: addressDocRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({ variant: 'destructive', title: 'Hata', description: 'Adres silinirken bir sorun oluştu.' });
      });
  };

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const openCompare = () => setIsCompareOpen(true);
  const closeCompare = () => setIsCompareOpen(false);

  useEffect(() => {
    if (cart.length === 0 && (isCompareOpen || transferState.status !== 'idle')) {
      setIsCompareOpen(false);
      setTransferState({ status: 'idle', markets: [], breakdown: {}, clickedLinks: [], totalPrice: 0, missingItemsList: [] });
    }
  }, [cart.length, isCompareOpen, transferState.status]);
  
  const isAppLoading = isAuthLoading || isProfileLoading || areAddressesLoading || isProductsLoading || isPricesLoading;

  const value: KilerContextType = {
    cart, user, userProfile, isUserLoading: isAppLoading, authLoading, 
    products, pantry, favorites, orders, chefScore, priceMatrix, flashingProducts, generatedRecipes,
    addresses,
    selectedAddressId,
    isCartOpen, isCompareOpen, selectedProduct, selectedRecipe, pendingCheckout, transferState,
    aiPrompt, isListening, isAiGenerating,
    addToCart, updateCartQuantity, removeFromCart, clearCart, toggleFavorite, togglePantry,
    signUpWithEmail, signInWithEmail, signInWithGoogle, signOut,
    addAddress, deleteAddress, selectAddress,
    openCart, closeCart, openCompare, closeCompare,
    setSelectedProduct, setSelectedRecipe,
    setPendingCheckout, setTransferState, addOrder,
    setAiPrompt, simulateVoiceTyping, handleGenerateRecipe,
    getMinPriceData
  };

  return <KilerContext.Provider value={value}>{children}</KilerContext.Provider>;
};

export const useKilerContext = () => {
  const context = useContext(KilerContext);
  if (context === undefined) {
    throw new Error('useKilerContext must be used within an KilerProvider');
  }
  return context;
};
```
---
### Dosya: `src/firebase/client-provider.tsx`
```tsx
'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const firebaseServices = useMemo(() => {
    // Initialize Firebase on the client side, once per component mount.
    return initializeFirebase();
  }, []); // Empty dependency array ensures this runs only once on mount

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      {children}
    </FirebaseProvider>
  );
}
```
---
### Dosya: `src/firebase/config.ts`
```ts
export const firebaseConfig = {
  "projectId": "studio-868189083-fd15d",
  "appId": "1:202075871123:web:4de607c9d90158a32dba66",
  "apiKey": "AIzaSyDqfZrBFCVqGbkRSeo8OLDtQnzr-BzIPpg",
  "authDomain": "makulmarket.com",
  "measurementId": "",
  "messagingSenderId": "202075871123"
};
```
---
### Dosya: `src/firebase/error-emitter.ts`
```ts
'use client';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * Defines the shape of all possible events and their corresponding payload types.
 * This centralizes event definitions for type safety across the application.
 */
export interface AppEvents {
  'permission-error': FirestorePermissionError;
}

// A generic type for a callback function.
type Callback<T> = (data: T) => void;

/**
 * A strongly-typed pub/sub event emitter.
 * It uses a generic type T that extends a record of event names to payload types.
 */
function createEventEmitter<T extends Record<string, any>>() {
  // The events object stores arrays of callbacks, keyed by event name.
  // The types ensure that a callback for a specific event matches its payload type.
  const events: { [K in keyof T]?: Array<Callback<T[K]>> } = {};

  return {
    /**
     * Subscribe to an event.
     * @param eventName The name of the event to subscribe to.
     * @param callback The function to call when the event is emitted.
     */
    on<K extends keyof T>(eventName: K, callback: Callback<T[K]>) {
      if (!events[eventName]) {
        events[eventName] = [];
      }
      events[eventName]?.push(callback);
    },

    /**
     * Unsubscribe from an event.
     * @param eventName The name of the event to unsubscribe from.
     * @param callback The specific callback to remove.
     */
    off<K extends keyof T>(eventName: K, callback: Callback<T[K]>) {
      if (!events[eventName]) {
        return;
      }
      events[eventName] = events[eventName]?.filter(cb => cb !== callback);
    },

    /**
     * Publish an event to all subscribers.
     * @param eventName The name of the event to emit.
     * @param data The data payload that corresponds to the event's type.
     */
    emit<K extends keyof T>(eventName: K, data: T[K]) {
      if (!events[eventName]) {
        return;
      }
      events[eventName]?.forEach(callback => callback(data));
    },
  };
}

// Create and export a singleton instance of the emitter, typed with our AppEvents interface.
export const errorEmitter = createEventEmitter<AppEvents>();
```
---
### Dosya: `src/firebase/errors.ts`
```ts
'use client';
import { getAuth, type User } from 'firebase/auth';

type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};

interface FirebaseAuthToken {
  name: string | null;
  email: string | null;
  email_verified: boolean;
  phone_number: string | null;
  sub: string;
  firebase: {
    identities: Record<string, string[]>;
    sign_in_provider: string;
    tenant: string | null;
  };
}

interface FirebaseAuthObject {
  uid: string;
  token: FirebaseAuthToken;
}

interface SecurityRuleRequest {
  auth: FirebaseAuthObject | null;
  method: string;
  path: string;
  resource?: {
    data: any;
  };
}

/**
 * Builds a security-rule-compliant auth object from the Firebase User.
 * @param currentUser The currently authenticated Firebase user.
 * @returns An object that mirrors request.auth in security rules, or null.
 */
function buildAuthObject(currentUser: User | null): FirebaseAuthObject | null {
  if (!currentUser) {
    return null;
  }

  const token: FirebaseAuthToken = {
    name: currentUser.displayName,
    email: currentUser.email,
    email_verified: currentUser.emailVerified,
    phone_number: currentUser.phoneNumber,
    sub: currentUser.uid,
    firebase: {
      identities: currentUser.providerData.reduce((acc, p) => {
        if (p.providerId) {
          acc[p.providerId] = [p.uid];
        }
        return acc;
      }, {} as Record<string, string[]>),
      sign_in_provider: currentUser.providerData[0]?.providerId || 'custom',
      tenant: currentUser.tenantId,
    },
  };

  return {
    uid: currentUser.uid,
    token: token,
  };
}

/**
 * Builds the complete, simulated request object for the error message.
 * It safely tries to get the current authenticated user.
 * @param context The context of the failed Firestore operation.
 * @returns A structured request object.
 */
function buildRequestObject(context: SecurityRuleContext): SecurityRuleRequest {
  let authObject: FirebaseAuthObject | null = null;
  try {
    // Safely attempt to get the current user.
    const firebaseAuth = getAuth();
    const currentUser = firebaseAuth.currentUser;
    if (currentUser) {
      authObject = buildAuthObject(currentUser);
    }
  } catch {
    // This will catch errors if the Firebase app is not yet initialized.
    // In this case, we'll proceed without auth information.
  }

  return {
    auth: authObject,
    method: context.operation,
    path: `/databases/(default)/documents/${context.path}`,
    resource: context.requestResourceData ? { data: context.requestResourceData } : undefined,
  };
}

/**
 * Builds the final, formatted error message for the LLM.
 * @param requestObject The simulated request object.
 * @returns A string containing the error message and the JSON payload.
 */
function buildErrorMessage(requestObject: SecurityRuleRequest): string {
  return `Missing or insufficient permissions: The following request was denied by Firestore Security Rules:
${JSON.stringify(requestObject, null, 2)}`;
}

/**
 * A custom error class designed to be consumed by an LLM for debugging.
 * It structures the error information to mimic the request object
 * available in Firestore Security Rules.
 */
export class FirestorePermissionError extends Error {
  public readonly request: SecurityRuleRequest;

  constructor(context: SecurityRuleContext) {
    const requestObject = buildRequestObject(context);
    super(buildErrorMessage(requestObject));
    this.name = 'FirebaseError';
    this.request = requestObject;
  }
}
```
---
### Dosya: `src/firebase/firestore/use-collection.tsx`
```tsx
'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Utility type to add an 'id' field to a given type T. */
export type WithId<T> = T & { id: string };

/**
 * Interface for the return value of the useCollection hook.
 * @template T Type of the document data.
 */
export interface UseCollectionResult<T> {
  data: WithId<T>[] | null; // Document data with ID, or null.
  isLoading: boolean;       // True if loading.
  error: FirestoreError | Error | null; // Error object, or null.
}

/* Internal implementation of Query:
  https://github.com/firebase/firebase-js-sdk/blob/c5f08a9bc5da0d2b0207802c972d53724ccef055/packages/firestore/src/lite-api/reference.ts#L143
*/
export interface InternalQuery extends Query<DocumentData> {
  _query: {
    path: {
      canonicalString(): string;
      toString(): string;
    }
  }
}

/**
 * React hook to subscribe to a Firestore collection or query in real-time.
 * Handles nullable references/queries.
 * 
 *
 * IMPORTANT! YOU MUST MEMOIZE the inputted memoizedTargetRefOrQuery or BAD THINGS WILL HAPPEN
 * use useMemo to memoize it per React guidence.  Also make sure that it's dependencies are stable
 * references
 *  
 * @template T Optional type for document data. Defaults to any.
 * @param {CollectionReference<DocumentData> | Query<DocumentData> | null | undefined} targetRefOrQuery -
 * The Firestore CollectionReference or Query. Waits if null/undefined.
 * @returns {UseCollectionResult<T>} Object with data, isLoading, error.
 */
export function useCollection<T = any>(
    memoizedTargetRefOrQuery: ((CollectionReference<DocumentData> | Query<DocumentData>) & {__memo?: boolean})  | null | undefined,
): UseCollectionResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    if (!memoizedTargetRefOrQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    // Directly use memoizedTargetRefOrQuery as it's assumed to be the final query
    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: ResultItemType[] = [];
        for (const doc of snapshot.docs) {
          results.push({ ...(doc.data() as T), id: doc.id });
        }
        setData(results);
        setError(null);
        setIsLoading(false);
      },
      (error: FirestoreError) => {
        // This logic extracts the path from either a ref or a query
        const path: string =
          memoizedTargetRefOrQuery.type === 'collection'
            ? (memoizedTargetRefOrQuery as CollectionReference).path
            : (memoizedTargetRefOrQuery as unknown as InternalQuery)._query.path.canonicalString()

        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path,
        })

        setError(contextualError)
        setData(null)
        setIsLoading(false)

        // trigger global error propagation
        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]); // Re-run if the target query/reference changes.
  if(memoizedTargetRefOrQuery && !memoizedTargetRefOrQuery.__memo) {
    throw new Error(memoizedTargetRefOrQuery + ' was not properly memoized using useMemoFirebase');
  }
  return { data, isLoading, error };
}
```
---
### Dosya: `src/firebase/firestore/use-doc.tsx`
```tsx
'use client';
    
import { useState, useEffect } from 'react';
import {
  DocumentReference,
  onSnapshot,
  DocumentData,
  FirestoreError,
  DocumentSnapshot,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Utility type to add an 'id' field to a given type T. */
type WithId<T> = T & { id: string };

/**
 * Interface for the return value of the useDoc hook.
 * @template T Type of the document data.
 */
export interface UseDocResult<T> {
  data: WithId<T> | null; // Document data with ID, or null.
  isLoading: boolean;       // True if loading.
  error: FirestoreError | Error | null; // Error object, or null.
}

/**
 * React hook to subscribe to a single Firestore document in real-time.
 * Handles nullable references.
 * 
 * IMPORTANT! YOU MUST MEMOIZE the inputted memoizedTargetRefOrQuery or BAD THINGS WILL HAPPEN
 * use useMemo to memoize it per React guidence.  Also make sure that it's dependencies are stable
 * references
 *
 *
 * @template T Optional type for document data. Defaults to any.
 * @param {DocumentReference<DocumentData> | null | undefined} docRef -
 * The Firestore DocumentReference. Waits if null/undefined.
 * @returns {UseDocResult<T>} Object with data, isLoading, error.
 */
export function useDoc<T = any>(
  memoizedDocRef: DocumentReference<DocumentData> | null | undefined,
): UseDocResult<T> {
  type StateDataType = WithId<T> | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    if (!memoizedDocRef) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    // Optional: setData(null); // Clear previous data instantly

    const unsubscribe = onSnapshot(
      memoizedDocRef,
      (snapshot: DocumentSnapshot<DocumentData>) => {
        if (snapshot.exists()) {
          setData({ ...(snapshot.data() as T), id: snapshot.id });
        } else {
          // Document does not exist
          setData(null);
        }
        setError(null); // Clear any previous error on successful snapshot (even if doc doesn't exist)
        setIsLoading(false);
      },
      (error: FirestoreError) => {
        const contextualError = new FirestorePermissionError({
          operation: 'get',
          path: memoizedDocRef.path,
        })

        setError(contextualError)
        setData(null)
        setIsLoading(false)

        // trigger global error propagation
        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return () => unsubscribe();
  }, [memoizedDocRef]); // Re-run if the memoizedDocRef changes.

  return { data, isLoading, error };
}
```
---
### Dosya: `src/firebase/index.ts`
```ts
'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore'

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  if (!getApps().length) {
    // Important! initializeApp() is called without any arguments because Firebase App Hosting
    // integrates with the initializeApp() function to provide the environment variables needed to
    // populate the FirebaseOptions in production. It is critical that we attempt to call initializeApp()
    // without arguments.
    let firebaseApp;
    try {
      // Attempt to initialize via Firebase App Hosting environment variables
      firebaseApp = initializeApp();
    } catch (e) {
      // Only warn in production because it's normal to use the firebaseConfig to initialize
      // during development
      if (process.env.NODE_ENV === "production") {
        console.warn('Automatic initialization failed. Falling back to firebase config object.', e);
      }
      firebaseApp = initializeApp(firebaseConfig);
    }

    return getSdks(firebaseApp);
  }

  // If already initialized, return the SDKs with the already initialized App
  return getSdks(getApp());
}

export function getSdks(firebaseApp: FirebaseApp) {
  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: getFirestore(firebaseApp)
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';

    
```
---
### Dosya: `src/firebase/non-blocking-login.tsx`
```tsx
'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  createUserWithEmailAndPassword(authInstance, email, password);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  signInWithEmailAndPassword(authInstance, email, password);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}
```
---
### Dosya: `src/firebase/non-blocking-updates.tsx`
```tsx
'use client';
    
import {
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  CollectionReference,
  DocumentReference,
  SetOptions,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import {FirestorePermissionError} from '@/firebase/errors';

/**
 * Initiates a setDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options: SetOptions) {
  setDoc(docRef, data, options).catch(error => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: docRef.path,
        operation: 'write', // or 'create'/'update' based on options
        requestResourceData: data,
      })
    )
  })
  // Execution continues immediately
}


/**
 * Initiates an addDoc operation for a collection reference.
 * Does NOT await the write operation internally.
 * Returns the Promise for the new doc ref, but typically not awaited by caller.
 */
export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  const promise = addDoc(colRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        })
      )
    });
  return promise;
}


/**
 * Initiates an updateDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  updateDoc(docRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        })
      )
    });
}


/**
 * Initiates a deleteDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  deleteDoc(docRef)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        })
      )
    });
}
```
---
### Dosya: `src/firebase/provider.tsx`
```tsx
'use client';

import React, { DependencyList, createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { Auth, User, onAuthStateChanged } from 'firebase/auth';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener'

interface FirebaseProviderProps {
  children: ReactNode;
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
}

// Internal state for user authentication
interface UserAuthState {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// Combined state for the Firebase context
export interface FirebaseContextState {
  areServicesAvailable: boolean; // True if core services (app, firestore, auth instance) are provided
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null; // The Auth service instance
  // User authentication state
  user: User | null;
  isUserLoading: boolean; // True during initial auth check
  userError: Error | null; // Error from auth listener
}

// Return type for useFirebase()
export interface FirebaseServicesAndUser {
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// Return type for useUser() - specific to user auth state
export interface UserHookResult { // Renamed from UserAuthHookResult for consistency if desired, or keep as UserAuthHookResult
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// React Context
export const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined);

/**
 * FirebaseProvider manages and provides Firebase services and user authentication state.
 */
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({
  children,
  firebaseApp,
  firestore,
  auth,
}) => {
  const [userAuthState, setUserAuthState] = useState<UserAuthState>({
    user: null,
    isUserLoading: true, // Start loading until first auth event
    userError: null,
  });

  // Effect to subscribe to Firebase auth state changes
  useEffect(() => {
    if (!auth) { // If no Auth service instance, cannot determine user state
      setUserAuthState({ user: null, isUserLoading: false, userError: new Error("Auth service not provided.") });
      return;
    }

    setUserAuthState({ user: null, isUserLoading: true, userError: null }); // Reset on auth instance change

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => { // Auth state determined
        setUserAuthState({ user: firebaseUser, isUserLoading: false, userError: null });
      },
      (error) => { // Auth listener error
        console.error("FirebaseProvider: onAuthStateChanged error:", error);
        setUserAuthState({ user: null, isUserLoading: false, userError: error });
      }
    );
    return () => unsubscribe(); // Cleanup
  }, [auth]); // Depends on the auth instance

  // Memoize the context value
  const contextValue = useMemo((): FirebaseContextState => {
    const servicesAvailable = !!(firebaseApp && firestore && auth);
    return {
      areServicesAvailable: servicesAvailable,
      firebaseApp: servicesAvailable ? firebaseApp : null,
      firestore: servicesAvailable ? firestore : null,
      auth: servicesAvailable ? auth : null,
      user: userAuthState.user,
      isUserLoading: userAuthState.isUserLoading,
      userError: userAuthState.userError,
    };
  }, [firebaseApp, firestore, auth, userAuthState]);

  return (
    <FirebaseContext.Provider value={contextValue}>
      <FirebaseErrorListener />
      {children}
    </FirebaseContext.Provider>
  );
};

/**
 * Hook to access core Firebase services and user authentication state.
 * Throws error if core services are not available or used outside provider.
 */
export const useFirebase = (): FirebaseServicesAndUser => {
  const context = useContext(FirebaseContext);

  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider.');
  }

  if (!context.areServicesAvailable || !context.firebaseApp || !context.firestore || !context.auth) {
    throw new Error('Firebase core services not available. Check FirebaseProvider props.');
  }

  return {
    firebaseApp: context.firebaseApp,
    firestore: context.firestore,
    auth: context.auth,
    user: context.user,
    isUserLoading: context.isUserLoading,
    userError: context.userError,
  };
};

/** Hook to access Firebase Auth instance. */
export const useAuth = (): Auth => {
  const { auth } = useFirebase();
  return auth;
};

/** Hook to access Firestore instance. */
export const useFirestore = (): Firestore => {
  const { firestore } = useFirebase();
  return firestore;
};

/** Hook to access Firebase App instance. */
export const useFirebaseApp = (): FirebaseApp => {
  const { firebaseApp } = useFirebase();
  return firebaseApp;
};

type MemoFirebase <T> = T & {__memo?: boolean};

export function useMemoFirebase<T>(factory: () => T, deps: DependencyList): T | (MemoFirebase<T>) {
  const memoized = useMemo(factory, deps);
  
  if(typeof memoized !== 'object' || memoized === null) return memoized;
  (memoized as MemoFirebase<T>).__memo = true;
  
  return memoized;
}

/**
 * Hook specifically for accessing the authenticated user's state.
 * This provides the User object, loading status, and any auth errors.
 * @returns {UserHookResult} Object with user, isUserLoading, userError.
 */
export const useUser = (): UserHookResult => { // Renamed from useAuthUser
  const { user, isUserLoading, userError } = useFirebase(); // Leverages the main hook
  return { user, isUserLoading, userError };
};
```
---
### Dosya: `src/hooks/use-mobile.tsx`
```tsx
import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}
```
---
### Dosya: `src/hooks/use-toast.ts`
```ts
"use client"

// Inspired by react-hot-toast library
import * as React from "react"

import type {
  ToastActionElement,
  ToastProps,
} from "@/components/ui/toast"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000

type ToasterToast = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: ToastActionElement
}

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
} as const

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

type ActionType = typeof actionTypes

type Action =
  | {
      type: ActionType["ADD_TOAST"]
      toast: ToasterToast
    }
  | {
      type: ActionType["UPDATE_TOAST"]
      toast: Partial<ToasterToast>
    }
  | {
      type: ActionType["DISMISS_TOAST"]
      toastId?: ToasterToast["id"]
    }
  | {
      type: ActionType["REMOVE_TOAST"]
      toastId?: ToasterToast["id"]
    }

interface State {
  toasts: ToasterToast[]
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const addToRemoveQueue = (toastId: string) => {
  if (toastTimeouts.has(toastId)) {
    return
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    })
  }, TOAST_REMOVE_DELAY)

  toastTimeouts.set(toastId, timeout)
}

export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }

    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      }

    case "DISMISS_TOAST": {
      const { toastId } = action

      // ! Side effects ! - This could be extracted into a dismissToast() action,
      // but I'll keep it here for simplicity
      if (toastId) {
        addToRemoveQueue(toastId)
      } else {
        state.toasts.forEach((toast) => {
          addToRemoveQueue(toast.id)
        })
      }

      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined
            ? {
                ...t,
                open: false,
              }
            : t
        ),
      }
    }
    case "REMOVE_TOAST":
      if (action.toastId === undefined) {
        return {
          ...state,
          toasts: [],
        }
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
  }
}

const listeners: Array<(state: State) => void> = []

let memoryState: State = { toasts: [] }

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => {
    listener(memoryState)
  })
}

type Toast = Omit<ToasterToast, "id">

function toast({ ...props }: Toast) {
  const id = genId()

  const update = (props: ToasterToast) =>
    dispatch({
      type: "UPDATE_TOAST",
      toast: { ...props, id },
    })
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })

  dispatch({
    type: "ADD_TOAST",
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss()
      },
    },
  })

  return {
    id: id,
    dismiss,
    update,
  }
}

function useToast() {
  const [state, setState] = React.useState<State>(memoryState)

  React.useEffect(() => {
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }, [state])

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }),
  }
}

export { useToast, toast }
```
---
### Dosya: `src/lib/data.ts`
```ts
import type { Market, MarketCategory, RecipeCategory, Product, Recipe, PriceMatrix, Pantry } from './types';

export const MARKETS: Market[] = [
  { id: 'm1', name: 'Getir', color: 'bg-purple-600', textColor: 'text-purple-700', deliveryFee: 29.90, minOrder: 150, logo: 'G', url: 'https://getir.com' },
  { id: 'm2', name: 'Migros', color: 'bg-orange-500', textColor: 'text-orange-600', deliveryFee: 39.90, minOrder: 250, logo: 'M', url: 'https://www.migros.com.tr' },
  { id: 'm3', name: 'Şok', color: 'bg-red-600', textColor: 'text-red-700', deliveryFee: 14.90, minOrder: 150, logo: 'Ş', url: 'https://www.sokmarket.com.tr' },
  { id: 'm4', name: 'A101', color: 'bg-blue-800', textColor: 'text-blue-900', deliveryFee: 19.90, minOrder: 200, logo: 'A', url: 'https://www.a101.com.tr' },
  { id: 'm5', name: 'CarrefourSA', color: 'bg-red-700', textColor: 'text-red-800', deliveryFee: 34.90, minOrder: 300, logo: 'C', url: 'https://www.carrefoursa.com' },
  { id: 'm6', name: 'Bizim Toptan', color: 'bg-blue-500', textColor: 'text-blue-600', deliveryFee: 49.90, minOrder: 500, logo: 'B', url: 'https://www.bizimtoptan.com.tr' },
  { id: 'm7', name: 'Anpa Gross', color: 'bg-green-600', textColor: 'text-green-700', deliveryFee: 24.90, minOrder: 200, logo: 'An', url: 'https://www.anpagross.com' },
  { id: 'm8', name: 'File', color: 'bg-gray-700', textColor: 'text-gray-800', deliveryFee: 29.90, minOrder: 250, logo: 'F', url: 'https://www.file.com.tr' },
  { id: 'm9', name: 'Kim Market', color: 'bg-yellow-500', textColor: 'text-yellow-600', deliveryFee: 22.90, minOrder: 180, logo: 'K', url: 'https://www.kimmarket.com' },
];

export const MARKET_CATEGORIES: MarketCategory[] = [
  { id: 'all', name: 'Tüm Ürünler', icon: '🌟' },
  { id: 'c1', name: 'Süt & Kahvaltılık', icon: '🥚' },
  { id: 'c2', name: 'Meyve & Sebze', icon: '🍎' },
  { id: 'c3', name: 'Temel Gıda', icon: '🧂' },
  { id: 'c4', name: 'Et & Tavuk', icon: '🥩' },
  { id: 'c5', name: 'Atıştırmalık', icon: '🍫' },
];

export const RECIPE_CATEGORIES: RecipeCategory[] = [
  { id: 'all', name: 'Tüm Tarifler' },
  { id: 'pratik', name: 'Pratik Lezzetler' },
  { id: 'anayemek', name: 'Ana Yemekler' },
  { id: 'tatli', name: 'Tatlılar' },
  { id: 'saglikli', name: 'Sağlıklı / Fit' },
];

const FALLBACK_PRODUCT: Product = { id: 'p_fallback', name: 'Ürün Bulunamadı', volume: '', baseAmount: 1, unitType: 'adet', category: '', image: 'p1', tag: null, tagColor: null, description: '', nutrition: null };

export const getSafeProduct = (products: Product[], id: string): Product => {
  if (!products || products.length === 0) return FALLBACK_PRODUCT;
  const found = products.find(p => p.id === id);
  return found || FALLBACK_PRODUCT;
};

export const STATIC_RECIPES: Recipe[] = [
  {
    id: 'r1', 
    title: 'Geleneksel Fırın Köfte ve Patates', 
    prepTime: '20 dk', cookTime: '35 dk', baseServings: 4, difficulty: 'Orta', category: 'anayemek', xpReward: 70, isPremium: false,
    image: 'r1',
    description: 'Aile sofralarının vazgeçilmezi, baharatlarla lezzetlendirilmiş tam kıvamında fırın köfte.',
    ingredients: [
      { productId: 'p9', reqAmount: 0.5, reqUnit: 'kg', note: 'Ana malzeme', substitutes: ['p18'] },
      { productId: 'p15', reqAmount: 0.5, reqUnit: 'kg', note: 'Elma dilim doğranmış patates' },
      { productId: 'p8', reqAmount: 0.2, reqUnit: 'kg', note: 'İnce rendelenmiş soğan' },
      { productId: 'p14', reqAmount: 0.02, reqUnit: 'kg', note: 'Ezilmiş sarımsak (2 diş)' },
      { productId: 'p13', reqAmount: 0.05, reqUnit: 'kg', note: 'Sosu için domates salçası' },
    ],
    steps: [
      'Derin bir kaba kıymayı, rendelenmiş soğanı ve ezilmiş sarımsağı ekleyip yoğurun.',
      'Ceviz büyüklüğünde parçalar koparıp şekil verin.',
      'Patatesleri elma dilimi şeklinde doğrayıp köftelerle birlikte fırın tepsisine dizin.',
      'Salçayı 1 bardak sıcak suyla açın, tepsinin üzerinde gezdirin.',
      'Önceden ısıtılmış 200 derece fırında patatesler kızarana kadar pişirin.'
    ]
  },
  {
    id: 'r2', 
    title: 'Yüksek Proteinli Tavuklu Pilav', 
    prepTime: '10 dk', cookTime: '20 dk', baseServings: 2, difficulty: 'Kolay', category: 'saglikli', xpReward: 50, isPremium: false,
    image: 'r2',
    description: 'Sporcuların favorisi, düşük yağlı ve yüksek proteinli, tam ölçülü tavuklu pilav.',
    ingredients: [
      { productId: 'p10', reqAmount: 0.4, reqUnit: 'kg', note: 'Kuşbaşı doğranmış tavuk' },
      { productId: 'p11', reqAmount: 0.2, reqUnit: 'kg', note: 'Yıkanmış süzülmüş pirinç' },
      { productId: 'p5', reqAmount: 0.05, reqUnit: 'kg', note: 'Kavururken lezzet katar', substitutes: ['p6'] },
      { productId: 'p16', reqAmount: 0.01, reqUnit: 'kg', note: 'Tatlandırmak için tuz' },
    ],
    steps: [
      'Pirinçleri sıcak tuzlu suda 15 dakika bekletip nişastasından arındırın ve süzün.',
      'Tavukları ayrı bir tavada suyunu salıp çekene kadar soteleyin, hafif tuz ekleyin.',
      'Pilav tenceresinde yağı kızdırıp pirinçleri şeffaflaşana kadar kavurun.',
      'Pirinçlerin üzerini 1 parmak geçecek kadar sıcak su ekleyip kısık ateşte demlenmeye bırakın.',
      'Pilavı tabağa alıp, üzerine sotelediğiniz tavukları ekleyerek servis yapın.'
    ]
  }
];

export const INITIAL_PANTRY: Pantry = {
  'p6': { date: 'Geçen Ay (Manuel)' },
  'p16': { date: 'Geçen Ay (Manuel)' },
  'p19': { date: 'Geçen Ay (Manuel)' }
};

export const formatAmount = (amount: number, unit: string) => {
  if (unit === 'adet') return `${Math.ceil(amount)} Adet`;
  if (unit === 'kg' && amount < 1) return `${Math.round(amount * 1000)} g`;
  if (unit === 'L' && amount < 1) return `${Math.round(amount * 1000)} ml`;
  return `${Number(amount.toFixed(2))} ${unit}`;
};
```
---
### Dosya: `src/lib/hooks.ts`
```ts
"use client";
import { useMemo, useCallback } from 'react';
import type { CartItem, PriceMatrix, Market, ComparisonResult, SmartSplit, Product, MarketCategory } from './types';
import { MARKETS } from './data';

export const usePriceCalculations = (priceMatrix: PriceMatrix) => {
  const getMinPriceData = useCallback((productId: string) => {
    const marketPrices = priceMatrix[productId] || {};
    const prices = Object.values(marketPrices).map(m => m.price);
    if (prices.length === 0) return { price: 0, oldPrice: 0 };
    const minPrice = Math.min(...prices);
    const bestMarketEntry = Object.values(marketPrices).find(m => m.price === minPrice);
    return { price: minPrice, oldPrice: bestMarketEntry?.oldPrice || 0 };
  }, [priceMatrix]);

  return { getMinPriceData };
};

export const useCartOptimization = (cart: CartItem[], priceMatrix: PriceMatrix) => {
  const { comparisonResults, smartSplitOptimization, bestValidTotal } = useMemo(() => {
    if (!cart || cart.length === 0) return { comparisonResults: [], smartSplitOptimization: null, bestValidTotal: 0 };

    const singleResults: ComparisonResult[] = MARKETS.map(market => {
      let productsTotal = 0;
      let missingItemsList: string[] = [];
      cart.forEach(cartItem => {
        const marketData = priceMatrix[cartItem.product.id]?.[market.id];
        if (marketData) {
          productsTotal += marketData.price * cartItem.quantity;
        } else {
          missingItemsList.push(cartItem.product.name);
        }
      });
      const grandTotal = Number((productsTotal + market.deliveryFee).toFixed(2));
      const canDeliverRaw = productsTotal >= market.minOrder;
      return { ...market, productsTotal, grandTotal, missingItems: missingItemsList.length, missingItemsList, canDeliver: canDeliverRaw && missingItemsList.length === 0 };
    }).sort((a, b) => {
      // Sort logic:
      // 1. Deliverable markets first
      // 2. Fewer missing items first
      // 3. Cheaper grand total first
      if (a.canDeliver !== b.canDeliver) return a.canDeliver ? -1 : 1;
      if (a.missingItems !== b.missingItems) return a.missingItems - b.missingItems;
      return a.grandTotal - b.grandTotal;
    });

    let bestSplit: SmartSplit | null = null;
    let minSplitTotal = Infinity;
    const bestValidSingle = singleResults.find(r => r.canDeliver);
    const baselineCost = bestValidSingle ? bestValidSingle.grandTotal : Infinity;

    const numMarkets = MARKETS.length;
    const totalCombinations = Math.pow(2, numMarkets);

    for (let i = 3; i < totalCombinations; i++) { // Combinations of 2 or more markets
      const comboMarkets = MARKETS.filter((_, index) => (i & (1 << index)));
      if (comboMarkets.length < 2) continue;

      let isComboPossible = true;
      let comboItemCost = 0;
      const marketSpend: Record<string, number> = {};
      const breakdown: Record<string, CartItem[]> = {};
      comboMarkets.forEach(m => { marketSpend[m.id] = 0; breakdown[m.id] = []; });

      for (const cartItem of cart) {
        let bestPriceForCombo = Infinity;
        let chosenMarketId: string | null = null;
        comboMarkets.forEach(m => {
          const price = priceMatrix[cartItem.product.id]?.[m.id]?.price;
          if (price !== undefined && price < bestPriceForCombo) { bestPriceForCombo = price; chosenMarketId = m.id; }
        });
        if (!chosenMarketId) {
          isComboPossible = false;
          break;
        }
        const itemTotal = bestPriceForCombo * cartItem.quantity;
        comboItemCost += itemTotal;
        marketSpend[chosenMarketId] += itemTotal;
        breakdown[chosenMarketId].push(cartItem);
      }

      if (!isComboPossible) continue;

      let comboDeliveryFees = 0;
      const finalMarketsUsed: Market[] = [];
      let isComboDeliverable = true;

      for (const m of comboMarkets) {
        if (marketSpend[m.id] > 0) {
          if (marketSpend[m.id] < m.minOrder) { isComboDeliverable = false; break; }
          comboDeliveryFees += m.deliveryFee;
          finalMarketsUsed.push(m);
        }
      }

      if (isComboDeliverable && finalMarketsUsed.length > 1) {
        const comboGrandTotal = Number((comboItemCost + comboDeliveryFees).toFixed(2));
        if (comboGrandTotal < minSplitTotal && comboGrandTotal < baselineCost) { // Show if any saving is made
          minSplitTotal = comboGrandTotal;
          bestSplit = { grandTotal: comboGrandTotal, savedAmount: Number((baselineCost - comboGrandTotal).toFixed(2)), markets: finalMarketsUsed, breakdown };
        }
      }
    }

    let finalBestTotal = 0;
    if (bestValidSingle) {
      finalBestTotal = bestValidSingle.grandTotal;
    }
    if (bestSplit) {
      finalBestTotal = bestSplit.grandTotal < finalBestTotal ? bestSplit.grandTotal : finalBestTotal;
    }

    return { comparisonResults: singleResults, smartSplitOptimization: bestSplit, bestValidTotal: finalBestTotal };
  }, [cart, priceMatrix]);
  
  return { comparisonResults, smartSplitOptimization, bestValidTotal };
};

export const useFilteredProducts = (products: Product[], searchQuery: string, activeCategory: string, sort: 'default' | 'price_asc' | 'price_desc', getMinPriceData: (id: string) => { price: number; oldPrice: number }, categories: MarketCategory[]) => {
  return useMemo(() => {
    let result = products.filter(p => {
      const lowerQuery = searchQuery.toLocaleLowerCase('tr-TR');
      const matchesSearch = p.name.toLocaleLowerCase('tr-TR').includes(lowerQuery) || p.category.toLocaleLowerCase('tr-TR').includes(lowerQuery);
      
      const categoryFromData = categories.find(c => c.name === p.category);
      const matchesCategory = activeCategory === 'all' || (categoryFromData && categoryFromData.id === activeCategory);

      return matchesSearch && matchesCategory;
    });

    if (sort === 'price_asc') {
      result.sort((a, b) => getMinPriceData(a.id).price - getMinPriceData(b.id).price);
    } else if (sort === 'price_desc') {
      result.sort((a, b) => getMinPriceData(b.id).price - getMinPriceData(a.id).price);
    }
    return result;
  }, [products, searchQuery, activeCategory, sort, getMinPriceData, categories]);
};
```
---
### Dosya: `src/lib/placeholder-images.json`
```json
{
  "placeholderImages": [
    {
      "id": "p1",
      "description": "Tam Yağlı Taze Süt",
      "imageUrl": "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&h=200&fit=crop",
      "imageHint": "milk carton"
    },
    {
      "id": "p2",
      "description": "Gezen Tavuk Yumurtası",
      "imageUrl": "https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=200&h=200&fit=crop",
      "imageHint": "eggs carton"
    },
    {
      "id": "p3",
      "description": "Dilimli Tost Peyniri",
      "imageUrl": "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=200&h=200&fit=crop",
      "imageHint": "sliced cheese"
    },
    {
      "id": "p5",
      "description": "Geleneksel Tereyağı",
      "imageUrl": "https://images.unsplash.com/photo-1589985392363-27a3e5dab4a4?w=200&h=200&fit=crop",
      "imageHint": "butter block"
    },
    {
      "id": "p4",
      "description": "Salkım Domates",
      "imageUrl": "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=200&h=200&fit=crop",
      "imageHint": "vine tomatoes"
    },
    {
      "id": "p8",
      "description": "Kuru Soğan",
      "imageUrl": "https://images.unsplash.com/photo-1508747703725-719777637510?w=200&h=200&fit=crop",
      "imageHint": "onions"
    },
    {
      "id": "p14",
      "description": "Taze Sarımsak",
      "imageUrl": "https://images.unsplash.com/photo-1540148426945-1473051f829f?w=200&h=200&fit=crop",
      "imageHint": "garlic bulbs"
    },
    {
      "id": "p15",
      "description": "Sarı Patates",
      "imageUrl": "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=200&fit=crop",
      "imageHint": "potatoes"
    },
    {
      "id": "p6",
      "description": "Sızma Zeytinyağı",
      "imageUrl": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=200&h=200&fit=crop",
      "imageHint": "olive oil"
    },
    {
      "id": "p11",
      "description": "Baldo Pirinç",
      "imageUrl": "https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=200&h=200&fit=crop",
      "imageHint": "rice bowl"
    },
    {
      "id": "p12",
      "description": "İtalyan Kesim Makarna",
      "imageUrl": "https://images.unsplash.com/photo-1551462147-16fabc093716?w=200&h=200&fit=crop",
      "imageHint": "pasta"
    },
    {
      "id": "p13",
      "description": "Domates Salçası",
      "imageUrl": "https://images.unsplash.com/photo-1588101438902-8618eb4eb611?w=200&h=200&fit=crop",
      "imageHint": "tomato paste"
    },
    {
      "id": "p16",
      "description": "İnce Öğütülmüş Tuz",
      "imageUrl": "https://images.unsplash.com/photo-1626197031507-c17099753214?w=200&h=200&fit=crop",
      "imageHint": "salt"
    },
    {
      "id": "p19",
      "description": "Buğday Unu",
      "imageUrl": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop",
      "imageHint": "flour"
    },
    {
      "id": "p20",
      "description": "Toz Şeker",
      "imageUrl": "https://images.unsplash.com/photo-1581441363689-1f3c3c41463a?w=200&h=200&fit=crop",
      "imageHint": "sugar"
    },
    {
      "id": "p9",
      "description": "Dana Kıyma",
      "imageUrl": "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=200&h=200&fit=crop",
      "imageHint": "ground beef"
    },
    {
      "id": "p10",
      "description": "Tavuk Göğsü",
      "imageUrl": "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop",
      "imageHint": "chicken breast"
    },
    {
      "id": "p18",
      "description": "Tavuk Kıyma",
      "imageUrl": "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop",
      "imageHint": "ground chicken"
    },
    {
      "id": "p7",
      "description": "Sütlü Çikolata",
      "imageUrl": "https://images.unsplash.com/photo-1548813351-871ce2868202?w=200&h=200&fit=crop",
      "imageHint": "chocolate bar"
    },
    {
      "id": "r1",
      "description": "Geleneksel Fırın Köfte ve Patates",
      "imageUrl": "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=600&h=400&fit=crop",
      "imageHint": "baked meatballs"
    },
    {
      "id": "r2",
      "description": "Yüksek Proteinli Tavuklu Pilav",
      "imageUrl": "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&h=400&fit=crop",
      "imageHint": "chicken rice"
    }
  ]
}
```
---
### Dosya: `src/lib/placeholder-images.ts`
```ts
import data from './placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PLACEHOLDER_IMAGES: ImagePlaceholder[] = data.placeholderImages;

const imageMap = new Map(PLACEHOLDER_IMAGES.map(img => [img.id, img.imageUrl]));

export const getImageUrl = (id: string): string => {
  return imageMap.get(id) || 'https://picsum.photos/seed/placeholder/200/200';
};
```
---
### Dosya: `src/lib/static-data.ts`
```ts
import type { Product, PriceMatrix } from './types';

export const STATIC_PRODUCTS: Product[] = [
  // Süt & Kahvaltılık
  { id: 'p1', name: 'Tam Yağlı Taze Süt', volume: '1 L', baseAmount: 1, unitType: 'L', category: 'Süt & Kahvaltılık', image: 'p1', tag: 'Günlük', tagColor: 'bg-blue-100 text-blue-800', description: 'Lezzetli ve besleyici, günlük taze süt.', nutrition: { kcal: 60, protein: 3.2, carbs: 4.8, fat: 3.3 } },
  { id: 'p2', name: 'Gezen Tavuk Yumurtası', volume: '10 Adet', baseAmount: 10, unitType: 'adet', category: 'Süt & Kahvaltılık', image: 'p2', tag: 'Organik', tagColor: 'bg-green-100 text-green-800', description: 'Özgür gezen tavuklardan elde edilen, lezzetli ve doğal yumurtalar.', nutrition: { kcal: 155, protein: 13, carbs: 1.1, fat: 11 } },
  { id: 'p3', name: 'Dilimli Tost Peyniri', volume: '200 g', baseAmount: 0.2, unitType: 'kg', category: 'Süt & Kahvaltılık', image: 'p3', tag: null, tagColor: null, description: 'Tost ve sandviçleriniz için pratik, lezzetli ve kolay eriyen dilimli peynir.', nutrition: { kcal: 350, protein: 25, carbs: 1.3, fat: 27 } },
  { id: 'p5', name: 'Geleneksel Tereyağı', volume: '250 g', baseAmount: 0.25, unitType: 'kg', category: 'Süt & Kahvaltılık', image: 'p5', tag: 'Gurme', tagColor: 'bg-amber-100 text-amber-800', description: 'Yemeklerinize ve kahvaltılarınıza eşsiz bir lezzet katacak geleneksel tereyağı.', nutrition: { kcal: 717, protein: 0.9, carbs: 0.1, fat: 81 } },
  
  // Meyve & Sebze
  { id: 'p4', name: 'Salkım Domates', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p4', tag: 'Taze', tagColor: 'bg-red-100 text-red-800', description: 'Yemek ve salatalarınız için sulu ve lezzetli salkım domatesler.', nutrition: { kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 } },
  { id: 'p8', name: 'Kuru Soğan', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p8', tag: null, tagColor: null, description: 'Her yemeğin temel taşı, lezzet verici kuru soğan.', nutrition: { kcal: 40, protein: 1.1, carbs: 9.3, fat: 0.1 } },
  { id: 'p14', name: 'Taze Sarımsak', volume: '250 g', baseAmount: 0.25, unitType: 'kg', category: 'Meyve & Sebze', image: 'p14', tag: null, tagColor: null, description: 'Yemeklerinize aroma katacak taze ve güçlü sarımsaklar.', nutrition: { kcal: 149, protein: 6.4, carbs: 33, fat: 0.5 } },
  { id: 'p15', name: 'Sarı Patates', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p15', tag: null, tagColor: null, description: 'Kızartmalık ve yemeklik, lezzetli sarı patatesler.', nutrition: { kcal: 77, protein: 2, carbs: 17, fat: 0.1 } },
  { id: 'p21', name: 'Salatalık', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Meyve & Sebze', image: 'p4', description: 'Salatalar ve sandviçler için taze ve çıtır salatalık.', nutrition: { kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1 }, tag: 'Çıtır', tagColor: 'bg-green-100 text-green-800' },
  { id: 'p22', name: 'Limon', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Meyve & Sebze', image: 'p4', description: 'Yemeklerinize ve içeceklerinize ferahlık katacak sulu limonlar.', nutrition: { kcal: 29, protein: 1.1, carbs: 9, fat: 0.3 }, tag: null, tagColor: null },

  // Temel Gıda
  { id: 'p6', name: 'Sızma Zeytinyağı', volume: '1 L', baseAmount: 1, unitType: 'L', category: 'Temel Gıda', image: 'p6', tag: 'Soğuk Sıkım', tagColor: 'bg-lime-100 text-lime-800', description: 'Salata ve yemekleriniz için saf ve doğal sızma zeytinyağı.', nutrition: { kcal: 884, protein: 0, carbs: 0, fat: 100 } },
  { id: 'p11', name: 'Baldo Pirinç', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'p11', tag: null, tagColor: null, description: 'Tane tane dökülen lezzetli pilavlar için ideal baldo pirinç.', nutrition: { kcal: 360, protein: 6.7, carbs: 79, fat: 0.7 } },
  { id: 'p12', name: 'İtalyan Kesim Makarna', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Temel Gıda', image: 'p12', tag: null, tagColor: null, description: 'Her türlü sosla uyumlu, kaliteli durum buğdayından İtalyan kesim makarna.', nutrition: { kcal: 371, protein: 13, carbs: 75, fat: 1.5 } },
  { id: 'p13', name: 'Domates Salçası', volume: '830 g', baseAmount: 0.83, unitType: 'kg', category: 'Temel Gıda', image: 'p13', tag: 'Ev Tipi', tagColor: 'bg-red-100 text-red-800', description: 'Yemeklerinize renk ve lezzet katacak, yoğun kıvamlı domates salçası.', nutrition: { kcal: 82, protein: 4, carbs: 19, fat: 0.5 } },
  { id: 'p16', name: 'İnce Öğütülmüş Tuz', volume: '750 g', baseAmount: 0.75, unitType: 'kg', category: 'Temel Gıda', image: 'p16', tag: 'İyotlu', tagColor: 'bg-slate-100 text-slate-800', description: 'Yemeklerinizin lezzetini dengelemek için ince öğütülmüş iyotlu tuz.', nutrition: null },
  { id: 'p19', name: 'Buğday Unu', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'p19', tag: null, tagColor: null, description: 'Hamur işleri ve tatlılarınız için yüksek kaliteli buğday unu.', nutrition: { kcal: 364, protein: 10, carbs: 76, fat: 1 } },
  { id: 'p20', name: 'Toz Şeker', volume: '1 kg', baseAmount: 1, unitType: 'kg', category: 'Temel Gıda', image: 'p20', tag: null, tagColor: null, description: 'Tatlılarınızı ve içeceklerinizi tatlandırmak için saf toz şeker.', nutrition: { kcal: 387, protein: 0, carbs: 100, fat: 0 } },

  // Et & Tavuk
  { id: 'p9', name: 'Dana Kıyma', volume: '400 g', baseAmount: 0.4, unitType: 'kg', category: 'Et & Tavuk', image: 'p9', tag: 'Az Yağlı', tagColor: 'bg-red-100 text-red-800', description: 'Yemekleriniz için taze çekilmiş, az yağlı dana kıyma.', nutrition: { kcal: 250, protein: 26, carbs: 0, fat: 15 } },
  { id: 'p10', name: 'Tavuk Göğsü', volume: '500 g', baseAmount: 0.5, unitType: 'kg', category: 'Et & Tavuk', image: 'p10', tag: null, tagColor: null, description: 'Düşük yağlı ve yüksek proteinli, sağlıklı öğünler için tavuk göğsü.', nutrition: { kcal: 165, protein: 31, carbs: 0, fat: 3.6 } },
  { id: 'p18', name: 'Tavuk Kıyma', volume: '400 g', baseAmount: 0.4, unitType: 'kg', category: 'Et & Tavuk', image: 'p18', tag: null, tagColor: null, description: 'Hafif ve lezzetli köfteler ve yemekler için tavuk kıyma.', nutrition: { kcal: 143, protein: 17, carbs: 0, fat: 8 } },

  // Atıştırmalık
  { id: 'p7', name: 'Sütlü Çikolata', volume: '80 g', baseAmount: 0.08, unitType: 'kg', category: 'Atıştırmalık', image: 'p7', tag: null, tagColor: null, description: 'Tatlı bir mola için klasik sütlü çikolata.', nutrition: { kcal: 535, protein: 8, carbs: 59, fat: 30 } },
  { id: 'p23', name: 'Patates Cipsi', volume: '150 g', baseAmount: 0.15, unitType: 'kg', category: 'Atıştırmalık', image: 'p7', description: 'Klasik, tuzlu ve çıtır patates cipsi.', nutrition: { kcal: 536, protein: 7, carbs: 53, fat: 34 }, tag: 'Klasik', tagColor: 'bg-yellow-100 text-yellow-800' },
  { id: 'p24', name: 'Tuzlu Fıstık', volume: '200 g', baseAmount: 0.2, unitType: 'kg', category: 'Atıştırmalık', image: 'p7', description: 'Kavrulmuş ve tuzlanmış, lezzetli fıstık içi.', nutrition: { kcal: 567, protein: 26, carbs: 16, fat: 49 }, tag: null, tagColor: null },
];

export const STATIC_PRICE_MATRIX: PriceMatrix = {
  "p1": { "m1": { "price": 35.50 }, "m2": { "price": 34.95, "oldPrice": 36.00 }, "m3": { "price": 35.75 }, "m4": { "price": 34.90 }, "m5": { "price": 36.20 }, "m6": { "price": 34.50 }, "m7": { "price": 35.80 }, "m8": { "price": 35.10 }, "m9": { "price": 35.40 } },
  "p2": { "m1": { "price": 45.00 }, "m2": { "price": 46.50 }, "m3": { "price": 44.90 }, "m4": { "price": 44.50, "oldPrice": 47.00 }, "m5": { "price": 47.00 }, "m6": { "price": 43.90 }, "m7": { "price": 45.50 }, "m8": { "price": 46.00 }, "m9": { "price": 45.20 } },
  "p3": { "m1": { "price": 62.90 }, "m2": { "price": 61.50 }, "m3": { "price": 63.25 }, "m4": { "price": 60.90 }, "m5": { "price": 64.00 }, "m6": { "price": 59.90 }, "m7": { "price": 62.50 }, "m8": { "price": 61.90 }, "m9": { "price": 63.00 } },
  "p4": { "m1": { "price": 28.50 }, "m2": { "price": 29.90 }, "m3": { "price": 27.95 }, "m4": { "price": 27.50 }, "m5": { "price": 30.50 }, "m6": { "price": 26.90 }, "m7": { "price": 28.90 }, "m8": { "price": 29.00 }, "m9": { "price": 28.20 } },
  "p5": { "m1": { "price": 85.00 }, "m2": { "price": 84.50 }, "m3": { "price": 86.00, "oldPrice": 89.90 }, "m4": { "price": 83.90 }, "m5": { "price": 87.00 }, "m6": { "price": 82.50 }, "m7": { "price": 85.50 }, "m8": { "price": 84.90 }, "m9": { "price": 85.20 } },
  "p6": { "m1": { "price": 120.50 }, "m2": { "price": 119.90 }, "m3": { "price": 121.00 }, "m4": { "price": 118.90 }, "m5": { "price": 122.00 }, "m6": { "price": 117.50 }, "m7": { "price": 120.90 }, "m8": { "price": 119.50 }, "m9": { "price": 121.50 } },
  "p7": { "m1": { "price": 18.75 }, "m2": { "price": 19.50 }, "m3": { "price": 18.90 }, "m4": { "price": 18.50 }, "m5": { "price": 20.00 }, "m6": { "price": 18.25 }, "m7": { "price": 19.20 }, "m8": { "price": 19.00 }, "m9": { "price": 18.80 } },
  "p8": { "m1": { "price": 12.90 }, "m2": { "price": 13.50 }, "m3": { "price": 12.75 }, "m4": { "price": 12.50 }, "m5": { "price": 14.00 }, "m6": { "price": 12.00 }, "m7": { "price": 13.20 }, "m8": { "price": 13.00 }, "m9": { "price": 12.80 } },
  "p9": { "m1": { "price": 150.00, "oldPrice": 165.00 }, "m2": { "price": 148.90 }, "m3": { "price": 152.00 }, "m4": { "price": 147.90 }, "m5": { "price": 155.00 }, "m6": { "price": 145.00 }, "m7": { "price": 151.00 }, "m8": { "price": 150.50 }, "m9": { "price": 149.90 } },
  "p10": { "m1": { "price": 95.50 }, "m2": { "price": 94.90 }, "m3": { "price": 96.00 }, "m4": { "price": 93.90 }, "m5": { "price": 98.00 }, "m6": { "price": 92.50 }, "m7": { "price": 95.90 }, "m8": { "price": 94.50 }, "m9": { "price": 96.50 } },
  "p11": { "m1": { "price": 42.50 }, "m2": { "price": 41.90 }, "m3": { "price": 43.00 }, "m4": { "price": 41.50 }, "m5": { "price": 44.00 }, "m6": { "price": 40.90 }, "m7": { "price": 42.90 }, "m8": { "price": 42.00 }, "m9": { "price": 43.50 } },
  "p12": { "m1": { "price": 15.50 }, "m2": { "price": 14.90 }, "m3": { "price": 15.75, "oldPrice": 16.50 }, "m4": { "price": 14.50 }, "m5": { "price": 16.00 }, "m6": { "price": 14.00 }, "m7": { "price": 15.20 }, "m8": { "price": 15.00 }, "m9": { "price": 15.40 } },
  "p13": { "m1": { "price": 38.50 }, "m2": { "price": 37.90 }, "m3": { "price": 39.00 }, "m4": { "price": 37.50 }, "m5": { "price": 40.00 }, "m6": { "price": 36.90 }, "m7": { "price": 38.90 }, "m8": { "price": 38.00 }, "m9": { "price": 39.50 } },
  "p14": { "m1": { "price": 10.50 }, "m2": { "price": 11.00 }, "m3": { "price": 10.25 }, "m4": { "price": 9.90 }, "m5": { "price": 11.50 }, "m6": { "price": 9.50 }, "m7": { "price": 10.80 }, "m8": { "price": 10.60 }, "m9": { "price": 10.90 } },
  "p15": { "m1": { "price": 14.50 }, "m2": { "price": 15.00 }, "m3": { "price": 14.25 }, "m4": { "price": 13.90 }, "m5": { "price": 15.50 }, "m6": { "price": 13.50 }, "m7": { "price": 14.80 }, "m8": { "price": 14.60 }, "m9": { "price": 14.90 } },
  "p16": { "m1": { "price": 8.50 }, "m2": { "price": 8.90 }, "m3": { "price": 8.25 }, "m4": { "price": 7.90 }, "m5": { "price": 9.00 }, "m6": { "price": 7.50 }, "m7": { "price": 8.80 }, "m8": { "price": 8.60 }, "m9": { "price": 8.70 } },
  "p18": { "m1": { "price": 75.00 }, "m2": { "price": 74.50 }, "m3": { "price": 76.00 }, "m4": { "price": 73.90 }, "m5": { "price": 78.00 }, "m6": { "price": 72.50 }, "m7": { "price": 75.90 }, "m8": { "price": 74.90 }, "m9": { "price": 76.50 } },
  "p19": { "m1": { "price": 25.50 }, "m2": { "price": 24.90 }, "m3": { "price": 26.00, "oldPrice": 27.50 }, "m4": { "price": 24.50 }, "m5": { "price": 27.00 }, "m6": { "price": 23.90 }, "m7": { "price": 25.90 }, "m8": { "price": 25.00 }, "m9": { "price": 26.50 } },
  "p20": { "m1": { "price": 30.50 }, "m2": { "price": 29.90 }, "m3": { "price": 31.00 }, "m4": { "price": 29.50 }, "m5": { "price": 32.00 }, "m6": { "price": 28.90 }, "m7": { "price": 30.90 }, "m8": { "price": 30.00 }, "m9": { "price": 31.50 } },
  "p21": { "m1": { "price": 19.90 }, "m2": { "price": 18.50, "oldPrice": 21.00 }, "m3": { "price": 20.50 }, "m4": { "price": 18.90 }, "m5": { "price": 21.00 }, "m6": { "price": 18.00 }, "m7": { "price": 20.00 }, "m8": { "price": 19.50 }, "m9": { "price": 19.80 } },
  "p22": { "m1": { "price": 17.50 }, "m2": { "price": 17.90 }, "m3": { "price": 16.95 }, "m4": { "price": 16.50 }, "m5": { "price": 18.50 }, "m6": { "price": 16.00 }, "m7": { "price": 17.80 }, "m8": { "price": 17.20 }, "m9": { "price": 17.60 } },
  "p23": { "m1": { "price": 22.00 }, "m2": { "price": 23.50 }, "m3": { "price": 21.90 }, "m4": { "price": 21.50 }, "m5": { "price": 24.00 }, "m6": { "price": 20.90 }, "m7": { "price": 22.50 }, "m8": { "price": 23.00 }, "m9": { "price": 22.20 } },
  "p24": { "m1": { "price": 46.50 }, "m2": { "price": 45.90 }, "m3": { "price": 44.50 }, "m4": { "price": 43.90, "oldPrice": 46.00 }, "m5": { "price": 47.00 }, "m6": { "price": 42.90 }, "m7": { "price": 45.50 }, "m8": { "price": 46.00 }, "m9": { "price": 45.20 } }
};
```
---
### Dosya: `src/lib/types.ts`
```ts
import type { User } from 'firebase/auth';

export type Market = {
  id: string;
  name: string;
  color: string;
  textColor: string;
  deliveryFee: number;
  minOrder: number;
  logo: string;
  url: string;
};

export type MarketCategory = {
  id: string;
  name: string;
  icon: string;
};

export type RecipeCategory = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  name: string;
  volume: string;
  baseAmount: number;
  unitType: 'L' | 'kg' | 'adet';
  category: string;
  image: string;
  tag: string | null;
  tagColor: string | null;
  description: string;
  nutrition: {
    kcal: number;
    protein: number;
    carbs: number;
    fat: number;
  } | null;
};

export type RecipeIngredient = {
  productId: string;
  reqAmount: number;
  reqUnit: string;
  note: string;
  substitutes?: string[];
};

export type Recipe = {
  id: string;
  title: string;
  prepTime: string;
  cookTime: string;
  baseServings: number;
  difficulty: string;
  category: string;
  xpReward: number;
  isPremium: boolean;
  image: string;
  description: string;
  ingredients: RecipeIngredient[];
  steps: string[];
};

export type PriceMatrix = Record<string, Record<string, { price: number; oldPrice?: number }>>;

export type CartItem = {
  product: Product;
  quantity: number;
};

export type UserProfile = {
  uid: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
};

export type Pantry = Record<string, { date: string }>;

export type Order = {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  markets: string[];
};

export type ComparisonResult = Market & {
  productsTotal: number;
  grandTotal: number;
  missingItems: number;
  missingItemsList: string[];
  canDeliver: boolean;
};

export type SmartSplit = {
  grandTotal: number;
  savedAmount: number;
  markets: Market[];
  breakdown: Record<string, CartItem[]>;
};

export type TransferState = {
  status: 'idle' | 'transferring' | 'success';
  markets: Market[];
  breakdown?: Record<string, CartItem[]>;
  clickedLinks: string[];
  totalPrice: number;
  missingItemsList: string[];
};

export type UserAddress = {
  id: string;
  name: string;
  fullAddress: string;
  icon: 'Home' | 'Briefcase' | 'MapPin';
};
```
---
### Dosya: `src/lib/utils.ts`
```ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```
---
### Dosya: `tailwind.config.ts`
```ts
import type {Config} from 'tailwindcss';

const config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        body: ['var(--font-pt-sans)', 'sans-serif'],
        headline: ['var(--font-pt-sans)', 'sans-serif'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config;
```
---
### Dosya: `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```


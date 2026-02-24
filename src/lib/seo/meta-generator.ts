// src/lib/seo/meta-generator.ts
/**
 * Profesyonel SEO Sistemi
 * Otomatik Meta Etiketler ve Structured Data
 */

export interface MetaTags {
  title: string;
  description: string;
  keywords: string[];
  ogImage?: string;
  canonical?: string;
}

export interface ProductData {
  name: string;
  description?: string;
  minPrice: number;
  maxPrice: number;
}

export class MetaGenerator {
  static generateHomePage(): MetaTags {
    return {
      title: "Makul Market | En Ucuz Market Fiyat Karşılaştırması",
      description: "Şok, Migros, A101 ve Carrefour fiyatlarını anında karşılaştır. Akıllı sepet optimizasyonu ile alışverişini %30 daha ucuz yap.",
      keywords: [
        "fiyat karşılaştırması",
        "en ucuz market",
        "Şok fiyatları",
        "Migros fiyatları",
        "A101 fiyatları",
        "Carrefour fiyatları",
        "akıllı alışveriş",
        "sepet optimizasyonu",
        "market fiyatları"
      ],
      ogImage: "/og/home.jpg",
      canonical: "https://www.makulmarket.com"
    };
  }

  static generateProductPage(productName: string, minPrice: number, maxPrice: number): MetaTags {
    const cleanName = productName.toLowerCase().replace(/[^a-z0-9\s]/g, '');
    return {
      title: `${productName} Fiyatları | En Ucuz Market - Makul Market`,
      description: `${productName} fiyatları ${minPrice.toFixed(2)} TL ile ${maxPrice.toFixed(2)} TL arasında. En ucuz ${productName} fiyatını hemen karşılaştır!`,
      keywords: [
        `${cleanName} fiyatı`,
        `${cleanName} en ucuz`,
        `${cleanName} karşılaştırması`,
        "market fiyatları",
        "akıllı alışveriş",
        "fiyat karşılaştırması"
      ],
      ogImage: `/og/products/${cleanName}.jpg`,
      canonical: `https://www.makulmarket.com/urun/${encodeURIComponent(cleanName)}`
    };
  }

  static generateBasketPage(): MetaTags {
    return {
      title: "Akıllı Sepet | En Ucuz Alışveriş Stratejisi - Makul Market",
      description: "Sepetindeki ürünler için en avantajlı alışveriş stratejisini bul. Hangi markette toplamda en ucuz alabileceğini öğren!",
      keywords: [
        "akıllı sepet",
        "alışveriş stratejisi",
        "sepet optimizasyonu",
        "en ucuz alışveriş",
        "market karşılaştırması"
      ],
      ogImage: "/og/basket.jpg",
      canonical: "https://www.makulmarket.com/basket"
    };
  }

  static generateSearchPage(query: string): MetaTags {
    return {
      title: `${query} Fiyatları | En Ucuz Market - Makul Market`,
      description: `${query} fiyatlarını Şok, Migros, A101 ve Carrefour'da karşılaştır. En ucuz ${query} fiyatını bul!`,
      keywords: [
        `${query} fiyatı`,
        `${query} en ucuz`,
        "market fiyatları",
        "fiyat karşılaştırması"
      ],
      canonical: `https://www.makulmarket.com/arama?q=${encodeURIComponent(query)}`
    };
  }

  // Structured Data (JSON-LD)
  static generateStructuredData(type: 'website' | 'product' | 'basket' | 'article', data?: ProductData) {
    switch (type) {
      case 'website':
        return {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "Makul Market",
          "url": "https://www.makulmarket.com",
          "description": "Türkiye'nin akıllı market fiyat karşılaştırma platformu",
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://www.makulmarket.com/arama?q={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        };

      case 'product':
        return {
          "@context": "https://schema.org",
          "@type": "Product",
          "name": data?.name,
          "description": data?.description || `${data?.name} fiyatları karşılaştırması`,
          "offers": {
            "@type": "AggregateOffer",
            "lowPrice": data?.minPrice,
            "highPrice": data?.maxPrice,
            "priceCurrency": "TRY"
          }
        };

      case 'basket':
        return {
          "@context": "https://schema.org",
          "@type": "Thing",
          "name": "Akıllı Sepet",
          "description": "Makul Market akıllı sepet optimizasyonu"
        };

      case 'article':
        return {
          "@context": "https://schema.org",
          "@type": "Article",
          "headline": data?.name,
          "description": data?.description
        };

      default:
        return null;
    }
  }

  // Organization Schema
  static generateOrganizationSchema() {
    return {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Makul Market",
      "url": "https://www.makulmarket.com",
      "logo": "https://www.makulmarket.com/logo.png",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+90-XXX-XXX-XXXX",
        "contactType": "customer service"
      },
      "sameAs": [
        "https://twitter.com/makulmarket",
        "https://instagram.com/makulmarket"
      ]
    };
  }
}

export default MetaGenerator;

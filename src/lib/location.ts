// src/lib/location.ts

export interface Market {
  id: string;
  name: string;
  brand: 'sok' | 'migros' | 'a101' | 'carrefour';
  latitude: number;
  longitude: number;
  deliveryRadiusKm: number;
  minOrderAmount: number;
  hasOnlineSupport: boolean;
}

// Mock market verisi (gerçek veri Supabase'ten gelecek)
const MOCK_MARKETS: Market[] = [
  {
    id: 'migros-istanbul-1',
    name: 'Migros Ataköy',
    brand: 'migros',
    latitude: 40.9876,
    longitude: 28.8345,
    deliveryRadiusKm: 10,
    minOrderAmount: 100,
    hasOnlineSupport: true,
  },
  {
    id: 'sok-istanbul-1',
    name: 'Şok Bakırköy',
    brand: 'sok',
    latitude: 40.9912,
    longitude: 28.8456,
    deliveryRadiusKm: 8,
    minOrderAmount: 75,
    hasOnlineSupport: true,
  },
  {
    id: 'a101-istanbul-1',
    name: 'A101 Yeşilköy',
    brand: 'a101',
    latitude: 40.9789,
    longitude: 28.8234,
    deliveryRadiusKm: 7,
    minOrderAmount: 50,
    hasOnlineSupport: true,
  },
  {
    id: 'carrefour-istanbul-1',
    name: 'CarrefourSA Yeşilyurt',
    brand: 'carrefour',
    latitude: 41.0023,
    longitude: 28.8567,
    deliveryRadiusKm: 12,
    minOrderAmount: 150,
    hasOnlineSupport: true,
  },
];

// Kullanıcının konumunu al (GPS veya manuel adres)
export async function getUserLocation(): Promise<{ lat: number; lng: number } | null> {
  try {
    // Önce tarayıcı konum izni iste
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 dakika cache
      });
    });

    return {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
    };
  } catch (error) {
    console.warn('Konum alınamadı:', error);
    return null;
  }
}

// Haversine formülü ile mesafe hesaplama (km)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Dünya yarıçapı (km)
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Kullanıcının konumuna göre marketleri filtrele
export function getNearbyMarkets(userLat: number, userLng: number, radiusKm = 15): Market[] {
  return MOCK_MARKETS.filter(market => {
    const distance = calculateDistance(userLat, userLng, market.latitude, market.longitude);
    return distance <= market.deliveryRadiusKm && market.hasOnlineSupport;
  }).sort((a, b) => {
    const distA = calculateDistance(userLat, userLng, a.latitude, a.longitude);
    const distB = calculateDistance(userLat, userLng, b.latitude, b.longitude);
    return distA - distB; // En yakından başla
  });
}

// Manuel adres girişi için reverse geocoding (Google Maps API entegrasyonu için hazır)
export async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  // Buraya Google Maps Geocoding API entegrasyonu gelecek
  // Şimdilik mock
  console.log('Geocoding address:', address);
  return { lat: 40.9876, lng: 28.8345 }; // İstanbul merkez
}

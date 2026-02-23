import { NextResponse } from 'next/server';
import { initializeApp, getApps, initializeApp as initializeClientApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';

// Reusing the interface from market-search
interface UnifiedProductResult {
    id: string;
    title: string;
    brand?: string;
    market: string;
    price: number;
    volume?: string;
    unitPrice?: string;
    imageUrl?: string;
    source: 'marketfiyati' | 'scraper';
}

const DISCOVERY_KEYWORDS = ['Süt', 'Ekmek', 'Yumurta', 'Peynir', 'Patates', 'Domates', 'Sıvı Yağ', 'Şeker', 'Çay', 'Makarna'];

export async function POST(request: Request) {
    // Basic security check
    const { searchParams } = new URL(request.url);
    const secret = searchParams.get('secret');
    if (secret !== process.env.API_SECRET && process.env.NODE_ENV === 'production') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const app = getApps().length === 0 ? initializeClientApp(firebaseConfig) : getApps()[0];
        const db = getFirestore(app);
        const discoveryColl = collection(db, 'discovery_products');

        console.log('Starting Daily Discovery Sync...');
        const allDiscoveryProducts: UnifiedProductResult[] = [];

        // Use environment variable for internal API calls in production
        const apiBaseUrl = process.env.API_BASE_URL || 'http://127.0.0.1:9002';

        // For each keyword, fetch top 3 results
        for (const q of DISCOVERY_KEYWORDS) {
            try {
                // Call internal market-search logic
                const res = await fetch(`${apiBaseUrl}/api/market-search?q=${encodeURIComponent(q)}`, {
                    cache: 'no-store'
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data.results && data.results.length > 0) {
                        // Take top 3 for discovery
                        allDiscoveryProducts.push(...data.results.slice(0, 3));
                    }
                }
            } catch (err) {
                console.error(`Error syncing keyword ${q}:`, err);
            }
        }

        if (allDiscoveryProducts.length > 0) {
            // Clear old discovery products (optional or overwrite)
            // For simplicity, we'll overwrite by ID or add new ones with a timestamp
            const syncTime = new Date().toISOString();

            for (const product of allDiscoveryProducts) {
                await setDoc(doc(discoveryColl, product.id), {
                    ...product,
                    syncedAt: syncTime
                });
            }

            return NextResponse.json({
                success: true,
                count: allDiscoveryProducts.length,
                syncedAt: syncTime
            });
        }

        return NextResponse.json({ success: false, message: 'No products found to sync' });

    } catch (error) {
        console.error('Sync Discovery Error:', error);
        return NextResponse.json({ error: 'Sync failed' }, { status: 500 });
    }
}

import type { PriceMatrix, Product } from '@/lib/types';
import { create } from '@/lib/simple-store';

type DataStore = {
  liveProducts: Product[];
  livePriceMatrix: PriceMatrix;
  discoveryProducts: Product[];
  discoveryPriceMatrix: PriceMatrix;
  isLiveSearching: boolean;
  lastSyncTime: string | null;
  setLiveProducts: (products: Product[]) => void;
  setLivePriceMatrix: (matrix: PriceMatrix) => void;
  setDiscoveryProducts: (products: Product[]) => void;
  setDiscoveryPriceMatrix: (matrix: PriceMatrix) => void;
  setIsLiveSearching: (value: boolean) => void;
  setLastSyncTime: (value: string | null) => void;
};

export const useDataStore = create<DataStore>((set) => ({
  liveProducts: [],
  livePriceMatrix: {},
  discoveryProducts: [],
  discoveryPriceMatrix: {},
  isLiveSearching: false,
  lastSyncTime: null,
  setLiveProducts: (products) => set({ liveProducts: products }),
  setLivePriceMatrix: (matrix) => set({ livePriceMatrix: matrix }),
  setDiscoveryProducts: (products) => set({ discoveryProducts: products }),
  setDiscoveryPriceMatrix: (matrix) => set({ discoveryPriceMatrix: matrix }),
  setIsLiveSearching: (value) => set({ isLiveSearching: value }),
  setLastSyncTime: (value) => set({ lastSyncTime: value }),
}));


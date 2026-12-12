import type { Product } from '../features/products/types';
export type RootStack = { Catalog: undefined; Detail: { product: Product } };
export type Tabs = { Products: undefined; Favorites: undefined };

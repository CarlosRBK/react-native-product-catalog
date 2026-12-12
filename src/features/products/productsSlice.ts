import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getProducts } from './api/productsApi';
import type { Product } from './types';

type LoadRequest =
  | { query: string; mode?: 'initial' }
  | { mode: 'refresh' | 'append' };

type ProductsState = {
  items: Product[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  page: number;
  hasMore: boolean;
  query: string;
  operation: 'initial' | 'refresh' | 'append' | null;
  currentRequestId: string | null;
};

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
  page: 0,
  hasMore: false,
  query: '',
  operation: null,
  currentRequestId: null,
};

export const fetchProducts = createAsyncThunk.withTypes<{
  state: { products: ProductsState };
}>()(
  'products/fetch',
  (request: LoadRequest, { getState, signal }) => {
    const { query, page } = getState().products;
    return getProducts(query, request.mode === 'append' ? page + 1 : 1, signal);
  },
  {
    condition(request, { getState }) {
      const state = getState().products;
      if (request.mode === 'append') {
        return state.hasMore && state.status !== 'loading';
      }
      if (request.mode === 'refresh') {
        return state.operation !== 'refresh' || state.status !== 'loading';
      }
      return true;
    },
  },
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(fetchProducts.pending, (state, { meta }) => {
      if ('query' in meta.arg) {
        Object.assign(state, initialState, { query: meta.arg.query.trim() });
      }
      state.operation = meta.arg.mode ?? 'initial';
      state.currentRequestId = meta.requestId;
      state.status = 'loading';
      state.error = null;
    });
    builder.addCase(fetchProducts.fulfilled, (state, { meta, payload }) => {
      if (meta.requestId !== state.currentRequestId) return;
      const items =
        meta.arg.mode === 'append'
          ? [...state.items, ...payload.items]
          : payload.items;
      state.items = Array.from(
        new Map(items.map(item => [item.id, item])).values(),
      );
      state.page = payload.page;
      state.hasMore = payload.hasMore;
      state.status = 'succeeded';
      state.currentRequestId = null;
      state.operation = null;
    });
    builder.addCase(fetchProducts.rejected, (state, { meta }) => {
      if (meta.requestId !== state.currentRequestId) return;
      state.currentRequestId = null;
      if (meta.aborted) {
        state.status = state.page ? 'succeeded' : 'idle';
        state.operation = null;
        return;
      }
      state.status = 'failed';
      state.error = 'No se pudieron cargar los productos.';
    });
  },
});

export default productsSlice.reducer;

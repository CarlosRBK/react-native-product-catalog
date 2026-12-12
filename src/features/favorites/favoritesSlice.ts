import {
  createAsyncThunk,
  createListenerMiddleware,
  createSelector,
  createSlice,
  isAnyOf,
  type PayloadAction,
} from '@reduxjs/toolkit';
import type { Product } from '../products/types';
import { readFavorites, writeFavorites } from './favoritesStorage';

type FavoritesState = {
  entities: Record<string, Product>;
  status: 'idle' | 'loading' | 'ready' | 'failed';
  saveFailed: boolean;
  lastChange: { id: number; previous: Product | null } | null;
};
type State = { favorites: FavoritesState };
const initialState: FavoritesState = {
  entities: {},
  status: 'idle',
  saveFailed: false,
  lastChange: null,
};

export const loadFavorites = createAsyncThunk.withTypes<{ state: State }>()(
  'favorites/load',
  async () => {
    const items = await readFavorites();
    return Object.fromEntries(items.map(product => [product.id, product]));
  },
  {
    condition: (_, { getState }) =>
      ['idle', 'failed'].includes(getState().favorites.status),
  },
);

const slice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    toggleFavorite(state, { payload }: PayloadAction<Product>) {
      if (state.status !== 'ready') return;
      const previous = state.entities[payload.id];
      state.lastChange = { id: payload.id, previous: previous ?? null };
      if (previous) delete state.entities[payload.id];
      else state.entities[payload.id] = payload;
    },
    undoFavorite(state) {
      if (!state.lastChange) return;
      const { id, previous } = state.lastChange;
      if (previous) state.entities[id] = previous;
      else delete state.entities[id];
      state.lastChange = null;
    },
    dismissChange(state) {
      state.lastChange = null;
    },
    retrySave() {},
    saveResult(state, action: PayloadAction<boolean>) {
      state.saveFailed = !action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(loadFavorites.pending, state => {
      state.status = 'loading';
    });
    builder.addCase(loadFavorites.fulfilled, (state, action) => {
      state.entities = action.payload;
      state.status = 'ready';
    });
    builder.addCase(loadFavorites.rejected, state => {
      state.status = 'failed';
    });
  },
});
export const { toggleFavorite, retrySave, undoFavorite, dismissChange } =
  slice.actions;
export default slice.reducer;
export const selectFavorites = createSelector(
  (state: State) => state.favorites.entities,
  entities => Object.values(entities),
);

export function createFavoritesListener() {
  const listener = createListenerMiddleware<State>();
  let queue = Promise.resolve();
  listener.startListening({
    matcher: isAnyOf(toggleFavorite, undoFavorite, retrySave),
    effect: (action, api) => {
      const state = api.getState();
      if (state.favorites.status !== 'ready') return;
      if (
        !retrySave.match(action) &&
        state.favorites.entities === api.getOriginalState().favorites.entities
      )
        return;
      const snapshot = selectFavorites(state);
      queue = queue.then(async () => {
        try {
          await writeFavorites(snapshot);
          api.dispatch(slice.actions.saveResult(true));
        } catch {
          api.dispatch(slice.actions.saveResult(false));
        }
      });
      return queue;
    },
  });
  return listener;
}

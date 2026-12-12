import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchProducts } from './productsSlice';

const SEARCH_DELAY = 300;

export function useProducts() {
  const dispatch = useAppDispatch();
  const { items, query, status, operation, hasMore, error } = useAppSelector(
    state => state.products,
  );
  const [input, setInput] = useState('');
  const term = input.trim();
  const pending = query !== term;
  const active = useRef<{ abort: () => void } | null>(null);
  const firstLoad = useRef(true);

  useEffect(() => {
    const search = () => {
      active.current = dispatch(fetchProducts({ query: term }));
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (firstLoad.current) {
      firstLoad.current = false;
      search();
    } else {
      timer = setTimeout(search, SEARCH_DELAY);
    }
    return () => {
      clearTimeout(timer);
      active.current?.abort();
    };
  }, [dispatch, term]);

  function loadMore() {
    if (!pending && hasMore && status === 'succeeded') {
      active.current = dispatch(fetchProducts({ mode: 'append' }));
    }
  }

  function refresh() {
    if (pending || (operation === 'refresh' && status === 'loading')) return;
    active.current?.abort();
    active.current = dispatch(fetchProducts({ mode: 'refresh' }));
  }

  function retry() {
    if (status !== 'failed' || pending) return;
    active.current = dispatch(
      fetchProducts({ mode: operation === 'append' ? 'append' : 'refresh' }),
    );
  }

  return {
    input,
    setInput,
    items,
    query,
    loadMore,
    refresh,
    retry,
    loading: pending || status === 'loading' || status === 'idle',
    refreshing: status === 'loading' && operation === 'refresh',
    appending: status === 'loading' && operation === 'append',
    error: pending ? null : error,
  };
}

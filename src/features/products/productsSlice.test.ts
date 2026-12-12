import { createAppStore } from '../../app/store';
import { httpClient } from '../../shared/api/httpClient';
import { fetchProducts } from './productsSlice';

jest.mock('../../shared/api/httpClient', () => ({
  httpClient: { get: jest.fn() },
}));

const get = jest.mocked(httpClient.get);

test('rechaza una página incompleta si avanzar descartaría productos', async () => {
  const store = createAppStore();
  get.mockResolvedValueOnce(response([product(1)], 20));
  await store.dispatch(fetchProducts({ query: '' }));
  expect(store.getState().products).toMatchObject({
    status: 'failed',
    page: 0,
    items: [],
  });
});

test('rejects invalid product prices before they reach the UI', async () => {
  const store = createAppStore();
  get.mockResolvedValueOnce({
    data: { products: [{ ...product(1), price: null }], total: 1, skip: 0 },
  });
  await store.dispatch(fetchProducts({ query: '' }));
  expect(store.getState().products).toMatchObject({
    status: 'failed',
    items: [],
    page: 0,
  });
});
const product = (id: number, title = `Phone ${id}`) => ({
  id,
  title,
  price: 20,
  description: 'Description',
  thumbnail: 'thumb',
  images: [],
});
const firstPage = Array.from({ length: 10 }, (_, i) => product(i + 1));
const response = (
  products: ReturnType<typeof product>[],
  total: number,
  skip = 0,
) => ({ data: { products, total, skip } });

beforeEach(() => get.mockReset());

test('loads each page once, deduplicates IDs and stops at the remote total', async () => {
  const store = createAppStore();
  get
    .mockResolvedValueOnce(response(firstPage, 12))
    .mockResolvedValueOnce(response([product(10), product(11)], 12, 10));
  await store.dispatch(fetchProducts({ query: '' }));
  const next = () => store.dispatch(fetchProducts({ mode: 'append' }));
  await Promise.all([next(), next()]);
  await next();
  expect(get).toHaveBeenCalledTimes(2);
  expect(get).toHaveBeenLastCalledWith(
    '/products',
    expect.objectContaining({
      params: expect.objectContaining({ limit: 10, skip: 10 }),
    }),
  );
  expect(store.getState().products).toMatchObject({
    page: 2,
    status: 'succeeded',
    hasMore: false,
    items: [...firstPage, product(11)],
  });
});

test('skips pages without title matches instead of showing a false empty result', async () => {
  const store = createAppStore();
  get
    .mockResolvedValueOnce(response(firstPage, 11))
    .mockResolvedValueOnce(response([product(11, 'Laptop')], 11, 10));
  await store.dispatch(fetchProducts({ query: '  laptop  ' }));
  expect(get).toHaveBeenLastCalledWith(
    '/products/search',
    expect.objectContaining({
      params: expect.objectContaining({ q: 'laptop', skip: 10 }),
    }),
  );
  expect(store.getState().products).toMatchObject({
    items: [product(11, 'Laptop')],
    hasMore: false,
    page: 2,
  });
});

test('late responses cannot overwrite a newer query', async () => {
  const store = createAppStore();
  let finish!: () => void;
  get
    .mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = () => resolve(response(firstPage, 10));
        }),
    )
    .mockResolvedValueOnce(response([], 0));
  const old = store.dispatch(fetchProducts({ query: '' }));
  await store.dispatch(fetchProducts({ query: 'missing' }));
  finish();
  await old;
  expect(store.getState().products).toMatchObject({
    items: [],
    query: 'missing',
    status: 'succeeded',
  });
});

test('a failed append preserves the page for retry; refresh replaces results', async () => {
  const store = createAppStore();
  get
    .mockResolvedValueOnce(response(firstPage, 11))
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(response([product(11)], 11, 10))
    .mockResolvedValueOnce(response([product(2)], 1));
  await store.dispatch(fetchProducts({ query: '' }));
  await store.dispatch(fetchProducts({ mode: 'append' }));
  expect(store.getState().products).toMatchObject({
    items: firstPage,
    page: 1,
    status: 'failed',
  });
  await store.dispatch(fetchProducts({ mode: 'append' }));
  expect(store.getState().products.items).toHaveLength(11);
  await store.dispatch(fetchProducts({ mode: 'refresh' }));
  expect(store.getState().products).toMatchObject({
    items: [product(2)],
    page: 1,
    error: null,
  });
});

test('refresh wins even if an older page fails afterward', async () => {
  const store = createAppStore();
  let fail!: () => void;
  get
    .mockResolvedValueOnce(response(firstPage, 11))
    .mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          fail = () => reject(new Error('Late failure'));
        }),
    )
    .mockResolvedValueOnce(response([product(3)], 1));
  await store.dispatch(fetchProducts({ query: '' }));
  const older = store.dispatch(fetchProducts({ mode: 'append' }));
  await store.dispatch(fetchProducts({ mode: 'refresh' }));
  fail();
  await older;
  expect(store.getState().products).toMatchObject({
    items: [product(3)],
    page: 1,
    hasMore: false,
    error: null,
    status: 'succeeded',
  });
});

test('aborting a request cancels HTTP without surfacing an error', async () => {
  const store = createAppStore();
  get.mockImplementationOnce(() => new Promise(() => {}));
  const request = store.dispatch(fetchProducts({ query: 'phone' }));
  request.abort();
  await request;
  expect(get.mock.calls[0][1]?.signal?.aborted).toBe(true);
  expect(store.getState().products).toMatchObject({
    status: 'idle',
    error: null,
  });
});

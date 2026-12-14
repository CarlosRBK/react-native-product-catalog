import { httpClient } from '../../../shared/api/httpClient';
import { isProduct, type Product } from '../types';

const PAGE_SIZE = 10;

type ProductsResponse = {
  products: unknown[];
  total: number;
  skip: number;
};

export async function getProducts(
  query: string,
  page: number,
  signal: AbortSignal,
) {
  const path = query ? '/products/search' : '/products';
  const term = query.toLowerCase();
  let current = page - 1;
  const items: Product[] = [];
  let hasMore: boolean;
  do {
    current++;
    const skip = (current - 1) * PAGE_SIZE;
    const { data } = await httpClient.get<ProductsResponse>(path, {
      signal,
      params: {
        limit: PAGE_SIZE,
        skip,
        select: 'id,title,price,description,thumbnail,images',
        ...(query && { q: query }),
      },
    });
    if (
      !Array.isArray(data.products) ||
      !data.products.every(isProduct) ||
      data.skip !== skip ||
      !Number.isSafeInteger(data.total) ||
      data.total < 0 ||
      data.products.length !==
        Math.min(PAGE_SIZE, Math.max(0, data.total - skip))
    ) {
      throw new Error('Invalid product page');
    }
    for (const product of data.products) {
      if (product.title.toLowerCase().includes(term)) items.push(product);
    }
    hasMore = skip + data.products.length < data.total;
  } while (items.length < PAGE_SIZE && hasMore);

  return { items, page: current, hasMore };
}

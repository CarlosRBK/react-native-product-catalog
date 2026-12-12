import { httpClient } from '../../../shared/api/httpClient';
import { isProduct } from '../types';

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
  // DummyJSON also searches descriptions. Page numbers refer to remote pages.
  for (let current = page; ; current++) {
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
      data.total < 0
    ) {
      throw new Error('Invalid product page');
    }
    const items = data.products.filter(product =>
      product.title.toLowerCase().includes(term),
    );
    const hasMore =
      data.products.length > 0 && skip + data.products.length < data.total;
    if (items.length || !hasMore) {
      return { items, page: current, hasMore };
    }
  }
}

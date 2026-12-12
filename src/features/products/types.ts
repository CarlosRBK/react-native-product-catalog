export type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  thumbnail: string;
  images: string[];
};

export function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== 'object') return false;
  const product = value as Partial<Product>;
  return (
    Number.isSafeInteger(product.id) &&
    typeof product.title === 'string' &&
    Number.isFinite(product.price) &&
    typeof product.description === 'string' &&
    typeof product.thumbnail === 'string' &&
    Array.isArray(product.images) &&
    product.images.every(image => typeof image === 'string')
  );
}

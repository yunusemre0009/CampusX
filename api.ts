export type Product = {
  id: number | string;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
  userId?: string;
  source?: 'firebase' | 'api';
};

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(
    'https://dummyjson.com/products?limit=20'
  );

  if (!response.ok) {
    throw new Error('Ürünler yüklenemedi.');
  }

  const data = await response.json();

  return data.products;
}
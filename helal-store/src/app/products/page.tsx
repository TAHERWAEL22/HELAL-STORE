import { Suspense } from 'react';
import ProductGallery from '@/components/ProductGallery';
import ProductGallerySkeleton from '@/components/ProductGallerySkeleton';
import { supabase } from '@/utils/supabase/client';
import { Product } from '@/types';

// Force dynamic rendering for real-time data
export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .gt('current_stock', 0)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }

  return (data as Product[]) || [];
}

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <Suspense fallback={<ProductGallerySkeleton />}>
      <ProductGallery initialProducts={products} />
    </Suspense>
  );
}

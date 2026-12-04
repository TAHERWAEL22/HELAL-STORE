'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, ArrowUpDown, Home, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import Navbar from './Navbar';

interface ProductGalleryProps {
  initialProducts: Product[];
}

type SortOption = 'newest' | 'price-low' | 'price-high';

export default function ProductGallery({ initialProducts }: ProductGalleryProps) {
  const [products] = useState<Product[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const { addToCart } = useCart();

  // Filter and sort products
  const filteredAndSortedProducts = useMemo(() => {
    const filtered = products.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Sort products
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
      default:
        filtered.sort((a, b) => 
          new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
        );
        break;
    }

    return filtered;
  }, [products, searchQuery, sortBy]);

  const handleAddToCart = (product: Product) => {
    addToCart(product);
  };

  return (
    <div className="min-h-screen bg-helal-primary text-helal-text">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 bg-gradient-to-br from-helal-secondary via-helal-primary to-helal-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-helal-text mb-4">
              Helal Store <span className="text-helal-accent">Collection</span>
            </h1>
            <p className="text-lg md:text-xl text-helal-muted max-w-3xl mx-auto mb-8">
              Discover our curated selection of premium clothing. Quality meets style in every piece.
            </p>
            
            {/* Breadcrumb */}
            <div className="flex items-center justify-center gap-2 text-sm text-helal-muted">
              <Link href="/" className="hover:text-helal-accent transition-colors flex items-center gap-1">
                <Home size={16} />
                Home
              </Link>
              <span>/</span>
              <span className="text-helal-accent">Products</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Search and Filter Bar */}
      <section className="sticky top-16 z-30 bg-helal-primary/95 backdrop-blur-md border-b border-helal-secondary shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Bar */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-helal-muted" size={20} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-helal-secondary rounded-lg text-helal-text placeholder-helal-muted focus:outline-none focus:ring-2 focus:ring-helal-accent transition-all"
                aria-label="Search products"
              />
            </div>

            {/* Sort and Filter Controls */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-3 bg-helal-secondary rounded-lg hover:bg-helal-secondary/80 transition-colors"
                aria-label="Toggle filters"
              >
                <SlidersHorizontal size={20} />
                <span className="hidden sm:inline">Filters</span>
              </button>

              <div className="relative flex-1 md:flex-none">
                <ArrowUpDown className="absolute left-3 top-1/2 transform -translate-y-1/2 text-helal-muted" size={20} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full md:w-48 pl-10 pr-4 py-3 bg-helal-secondary rounded-lg text-helal-text focus:outline-none focus:ring-2 focus:ring-helal-accent transition-all appearance-none cursor-pointer"
                  aria-label="Sort products"
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-helal-secondary rounded-lg"
              >
                <p className="text-helal-muted text-sm">
                  Showing {filteredAndSortedProducts.length} of {products.length} products
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {filteredAndSortedProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <ShoppingBag size={64} className="mx-auto text-helal-muted mb-4" />
            <h3 className="text-2xl font-bold text-helal-text mb-2">No products found</h3>
            <p className="text-helal-muted mb-6">
              {searchQuery ? `No results for "${searchQuery}"` : 'No products available at the moment'}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="px-6 py-3 bg-helal-accent text-helal-primary font-bold rounded-lg hover:bg-helal-accent/90 transition-colors"
              >
                Clear Search
              </button>
            )}
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {filteredAndSortedProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </section>

      {/* Back to Top Button */}
      <div className="fixed bottom-8 right-8 z-20">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="p-4 bg-helal-accent text-helal-primary rounded-full shadow-lg hover:scale-110 transition-transform"
          aria-label="Scroll to top"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// Product Card Component
interface ProductCardProps {
  product: Product;
  index: number;
  onAddToCart: (product: Product) => void;
}

function ProductCard({ product, index, onAddToCart }: ProductCardProps) {
  const currentStock = product.current_stock !== undefined ? product.current_stock : product.quantity;
  const isOutOfStock = currentStock === 0;
  const isLowStock = currentStock > 0 && currentStock < 5;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative bg-helal-secondary rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-gray-800">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            priority={index < 4}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-helal-secondary">
            <ShoppingBag size={64} className="text-helal-muted" />
          </div>
        )}

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <span className="text-white text-xl font-bold">OUT OF STOCK</span>
          </div>
        )}

        {/* Low Stock Badge */}
        {isLowStock && !isOutOfStock && (
          <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
            Only {currentStock} left!
          </div>
        )}

        {/* Category Badge */}
        <div className="absolute top-3 left-3 bg-helal-accent/90 text-helal-primary px-3 py-1 rounded-full text-xs font-bold">
          {product.category}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-helal-text mb-2 line-clamp-2 group-hover:text-helal-accent transition-colors">
          {product.name}
        </h3>
        
        {product.description && (
          <p className="text-sm text-helal-muted mb-3 line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-2xl font-bold text-helal-accent">
              {product.price.toFixed(2)} EGP
            </span>
          </div>
          <div className="text-sm text-helal-muted">
            Stock: <span className={currentStock < 5 ? 'text-red-400 font-bold' : 'text-helal-text'}>{currentStock}</span>
          </div>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={() => !isOutOfStock && onAddToCart(product)}
          disabled={isOutOfStock}
          className={`w-full py-3 rounded-lg font-bold transition-all duration-300 ${
            isOutOfStock
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-helal-accent text-helal-primary hover:bg-helal-accent/90 hover:scale-105 active:scale-95'
          }`}
          aria-label={`Add ${product.name} to cart`}
        >
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>

      {/* Hover Effect Border */}
      <div className="absolute inset-0 border-2 border-helal-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl pointer-events-none" />
    </motion.div>
  );
}

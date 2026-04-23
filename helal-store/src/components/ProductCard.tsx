'use client';

import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
    product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
    const { addToCart } = useCart();

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="group relative bg-helal-secondary/50 rounded-xl overflow-hidden border border-helal-accent/10 hover:border-helal-accent/50 transition-colors shadow-lg"
        >
            {/* Image Placeholder or Actual Image */}
            <div className="relative h-64 overflow-hidden bg-gray-900">
                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-helal-muted">
                        No Image
                    </div>
                )}

                {/* Overlay Add Button */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => addToCart(product)}
                        className="bg-helal-accent text-helal-primary px-6 py-2 rounded-full font-bold flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform"
                    >
                        <Plus size={18} /> Add to Cart
                    </motion.button>
                </div>
            </div>

            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-helal-text truncate mr-2">
                        {product.name}
                    </h3>
                    <span className="text-helal-accent font-bold">
                        ${product.price.toFixed(2)}
                    </span>
                </div>
                <p className="text-helal-muted text-sm line-clamp-2 mb-3">
                    {product.description}
                </p>
                <div className="flex items-center justify-between text-xs text-helal-muted/50 uppercase tracking-wider">
                    <span>{product.category}</span>
                    <span className={product.stock_status === 'IN_STOCK' ? 'text-green-500' : 'text-red-500'}>
                        {product.stock_status.replace('_', ' ')}
                    </span>
                </div>
            </div>
        </motion.div>
    );
}

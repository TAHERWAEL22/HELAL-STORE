'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Menu, X, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import CartDrawer from './CartDrawer';

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const { cartCount, toggleCart } = useCart();

    return (
        <>
            <nav className="fixed w-full z-40 bg-helal-primary/90 backdrop-blur-md border-b border-helal-secondary">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center">
                            <Link href="/" className="text-2xl font-bold text-helal-accent tracking-wider">
                                HELAL STORE
                            </Link>
                        </div>

                        <div className="hidden md:block">
                            <div className="ml-10 flex items-baseline space-x-8">
                                <Link href="/" className="text-helal-text hover:text-helal-accent px-3 py-2 rounded-md text-sm font-medium transition-colors">
                                    Home
                                </Link>
                                <Link href="/products" className="text-helal-text hover:text-helal-accent px-3 py-2 rounded-md text-sm font-medium transition-colors">
                                    Products
                                </Link>
                                <Link href="/about" className="text-helal-text hover:text-helal-accent px-3 py-2 rounded-md text-sm font-medium transition-colors">
                                    About
                                </Link>
                                <Link href="/admin/login" className="text-helal-muted hover:text-helal-text px-3 py-2 rounded-md text-sm font-medium transition-colors">
                                    Admin
                                </Link>
                            </div>
                        </div>

                        <div className="hidden md:flex items-center space-x-6">
                            <button className="text-helal-text hover:text-helal-accent transition-colors">
                                <Search size={20} />
                            </button>
                            <button
                                onClick={toggleCart}
                                className="text-helal-text hover:text-helal-accent transition-colors relative"
                            >
                                <ShoppingCart size={20} />
                                {cartCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-helal-accent text-helal-primary text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center">
                                        {cartCount}
                                    </span>
                                )}
                            </button>
                        </div>

                        <div className="-mr-2 flex md:hidden">
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="inline-flex items-center justify-center p-2 rounded-md text-helal-text hover:text-helal-accent focus:outline-none"
                            >
                                {isOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>
                </div>

                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="md:hidden bg-helal-secondary"
                        >
                            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                                <Link href="/" className="block text-helal-text hover:text-helal-accent px-3 py-2 rounded-md text-base font-medium">
                                    Home
                                </Link>
                                <Link href="/products" className="block text-helal-text hover:text-helal-accent px-3 py-2 rounded-md text-base font-medium">
                                    Products
                                </Link>
                                <Link href="/about" className="block text-helal-text hover:text-helal-accent px-3 py-2 rounded-md text-base font-medium">
                                    About
                                </Link>
                                <Link href="/admin/login" className="block text-helal-text hover:text-helal-accent px-3 py-2 rounded-md text-base font-medium">
                                    Admin
                                </Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>
            <CartDrawer />
        </>
    );
}

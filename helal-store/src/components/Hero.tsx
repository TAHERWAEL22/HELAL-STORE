'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function Hero() {
    return (
        <section className="relative h-screen flex items-center justify-center overflow-hidden">
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-helal-primary via-helal-secondary to-black z-0" />

            {/* Abstract Background Element (optional visual flair) */}
            <div className="absolute top-0 right-0 w-1/2 h-full bg-helal-accent/5 blur-[150px] rounded-full pointer-events-none" />

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <span className="inline-block py-1 px-3 rounded-full bg-helal-accent/10 text-helal-accent text-sm font-semibold mb-6 border border-helal-accent/20">
                        Premium Fashion Collection
                    </span>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-helal-text mb-6 leading-tight">
                        Elevate Your Style with <br />
                        <span className="text-helal-accent">Helal Store</span>
                    </h1>
                    <p className="mt-4 text-xl text-helal-muted max-w-2xl mx-auto mb-10">
                        Discover a curated selection of modern, high-quality clothing designed for those who appreciate elegance and comfort.
                    </p>

                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link href="/products">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-8 py-4 bg-helal-accent text-helal-primary font-bold rounded-lg shadow-lg hover:shadow-helal-accent/50 transition-all text-lg"
                            >
                                Shop Now
                            </motion.button>
                        </Link>
                        <Link href="/about">
                            <motion.button
                                whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                                whileTap={{ scale: 0.95 }}
                                className="px-8 py-4 bg-transparent border border-helal-muted text-helal-text font-bold rounded-lg hover:border-helal-text transition-all text-lg"
                            >
                                Learn More
                            </motion.button>
                        </Link>
                    </div>
                </motion.div>
            </div>

            {/* Floating Discount Badge */}
            <motion.div
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 1, type: 'spring', stiffness: 100 }}
                className="absolute bottom-10 right-10 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 shadow-2xl hidden md:block"
            >
                <div className="text-helal-accent font-bold text-3xl">30% OFF</div>
                <div className="text-helal-text text-sm">On your first order</div>
            </motion.div>
        </section>
    );
}

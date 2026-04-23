'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useState } from 'react';
import { supabase } from '@/utils/supabase/client';

export default function CartDrawer() {
    const { cart, isCartOpen, toggleCart, removeFromCart, clearCart, cartTotal } = useCart();
    const [checkingOut, setCheckingOut] = useState(false);
    const [step, setStep] = useState<'cart' | 'details'>('cart');
    const [customerDetails, setCustomerDetails] = useState({
        name: '',
        address: '',
        phone: '',
        payment_method: 'CASH'
    });

    const handleCheckoutSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setCheckingOut(true);

        try {
            const { error } = await supabase.from('orders').insert([
                {
                    customer_name: customerDetails.name,
                    address: customerDetails.address,
                    phone: customerDetails.phone,
                    payment_method: customerDetails.payment_method,
                    total_amount: cartTotal,
                    status: 'PENDING'
                }
            ]);

            if (error) throw error;

            alert('Order placed successfully!');
            clearCart();
            toggleCart();
            setStep('cart');
        } catch (error: any) {
            alert('Error placing order: ' + error.message);
        } finally {
            setCheckingOut(false);
        }
    };

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={toggleCart}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 h-full w-full max-w-md bg-helal-primary border-l border-helal-secondary z-50 shadow-2xl flex flex-col"
                    >
                        <div className="p-6 border-b border-helal-secondary flex items-center justify-between">
                            <h2 className="text-xl font-bold text-helal-text flex items-center gap-2">
                                <ShoppingBag className="text-helal-accent" /> {step === 'cart' ? 'Your Cart' : 'Checkout Details'}
                            </h2>
                            <button
                                onClick={toggleCart}
                                className="text-helal-muted hover:text-white transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {step === 'cart' ? (
                            <>
                                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                    {cart.length === 0 ? (
                                        <div className="h-full flex flex-col items-center justify-center text-helal-muted">
                                            <ShoppingBag size={48} className="mb-4 opacity-50" />
                                            <p>Your cart is empty.</p>
                                        </div>
                                    ) : (
                                        cart.map((item) => (
                                            <motion.div
                                                key={item.id}
                                                layout
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="flex items-center gap-4 bg-helal-secondary/50 p-4 rounded-lg"
                                            >
                                                {item.image_url && <img
                                                    src={item.image_url}
                                                    alt={item.name}
                                                    className="w-16 h-16 object-cover rounded-md bg-gray-800"
                                                />}
                                                <div className="flex-1">
                                                    <h3 className="text-helal-text font-medium">{item.name}</h3>
                                                    <p className="text-helal-accent text-sm">
                                                        ${item.price.toFixed(2)} x {item.quantity}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => removeFromCart(item.id)}
                                                    className="text-red-400 hover:text-red-300 transition-colors p-2"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </motion.div>
                                        ))
                                    )}
                                </div>

                                {cart.length > 0 && (
                                    <div className="p-6 border-t border-helal-secondary bg-helal-secondary/30">
                                        <div className="flex justify-between items-center mb-6 text-xl font-bold text-helal-text">
                                            <span>Total</span>
                                            <span>${cartTotal.toFixed(2)}</span>
                                        </div>
                                        <button
                                            onClick={() => setStep('details')}
                                            className="w-full py-4 bg-helal-accent text-helal-primary font-bold rounded-lg hover:bg-yellow-400 transition-colors"
                                        >
                                            Proceed to Checkout
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col p-6 space-y-4">
                                <div>
                                    <label className="block text-sm text-helal-muted mb-1">Full Name</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full p-3 bg-helal-secondary rounded-lg text-helal-text outline-none focus:ring-1 focus:ring-helal-accent"
                                        value={customerDetails.name}
                                        onChange={e => setCustomerDetails({ ...customerDetails, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-helal-muted mb-1">Address</label>
                                    <textarea
                                        required
                                        className="w-full p-3 bg-helal-secondary rounded-lg text-helal-text outline-none focus:ring-1 focus:ring-helal-accent"
                                        value={customerDetails.address}
                                        onChange={e => setCustomerDetails({ ...customerDetails, address: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-helal-muted mb-1">Phone</label>
                                    <input
                                        required
                                        type="tel"
                                        className="w-full p-3 bg-helal-secondary rounded-lg text-helal-text outline-none focus:ring-1 focus:ring-helal-accent"
                                        value={customerDetails.phone}
                                        onChange={e => setCustomerDetails({ ...customerDetails, phone: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-helal-muted mb-1">Payment Method</label>
                                    <select
                                        className="w-full p-3 bg-helal-secondary rounded-lg text-helal-text outline-none focus:ring-1 focus:ring-helal-accent"
                                        value={customerDetails.payment_method}
                                        onChange={e => setCustomerDetails({ ...customerDetails, payment_method: e.target.value })}
                                    >
                                        <option value="CASH">Cash on Delivery</option>
                                        <option value="ONLINE">Online Payment (Mock)</option>
                                    </select>
                                </div>

                                <div className="flex-1"></div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setStep('cart')}
                                        className="flex-1 py-3 bg-helal-secondary/80 text-helal-text font-bold rounded-lg hover:bg-helal-secondary transition-colors"
                                    >
                                        Back
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={checkingOut}
                                        className="flex-[2] py-3 bg-helal-accent text-helal-primary font-bold rounded-lg hover:bg-yellow-400 transition-colors disabled:opacity-50"
                                    >
                                        {checkingOut ? 'Placing Order...' : 'Confirm Order'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

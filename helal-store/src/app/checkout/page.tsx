'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { placeOrder } from '@/app/actions/order';
import { useCart } from '@/context/CartContext';
import { ShoppingCart, CreditCard, Banknote, CheckCircle } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function CheckoutPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const { cart: cartItems, clearCart } = useCart();

  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const formData = new FormData(e.currentTarget);
    formData.append('items', JSON.stringify(cartItems));
    formData.append('total_price', totalPrice.toString());

    startTransition(async () => {
      const result = await placeOrder(formData);
      
      if (result.success) {
        setOrderPlaced(true);
        setOrderNumber(result.order?.order_number || '');
        clearCart();
        toast.success(result.message || 'Order placed successfully!');
      } else {
        toast.error(result.error || 'Failed to place order');
      }
    });
  };

  if (!orderPlaced && cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 text-center">
        <ShoppingCart className="w-16 h-16 text-gray-500 mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">Your cart is empty</h1>
        <p className="text-gray-400 mb-6">Add some products before checking out.</p>
        <button
          onClick={() => router.push('/products')}
          className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-8 rounded-lg transition-colors"
        >
          Browse Products
        </button>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-gray-800 rounded-2xl shadow-2xl p-8 text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-4">Order Placed!</h1>
          <p className="text-gray-400 mb-2">Your order has been received</p>
          <p className="text-2xl font-bold text-yellow-400 mb-6">#{orderNumber}</p>
          <p className="text-gray-400 mb-8">
            We'll send you an email confirmation shortly.
          </p>
          <button
            onClick={() => router.push('/')}
            className="w-full bg-yellow-400 text-gray-900 font-bold py-3 rounded-lg hover:bg-yellow-300 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <Toaster position="top-right" />
      
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8 flex items-center gap-3">
          <ShoppingCart size={40} className="text-yellow-400" />
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Checkout Form */}
          <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Customer Information</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="customer_name"
                  required
                  placeholder="John Doe"
                  className="w-full p-3 bg-gray-700 rounded-lg text-white outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="customer_email"
                  required
                  placeholder="john@example.com"
                  className="w-full p-3 bg-gray-700 rounded-lg text-white outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="customer_phone"
                  placeholder="01234567890"
                  className="w-full p-3 bg-gray-700 rounded-lg text-white outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Payment Method *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-3 p-4 bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors">
                    <input
                      type="radio"
                      name="payment_method"
                      value="Cash"
                      defaultChecked
                      className="w-4 h-4"
                    />
                    <Banknote size={20} className="text-green-400" />
                    <span className="text-white font-medium">Cash</span>
                  </label>
                  <label className="flex items-center gap-3 p-4 bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors">
                    <input
                      type="radio"
                      name="payment_method"
                      value="Online"
                      className="w-4 h-4"
                    />
                    <CreditCard size={20} className="text-blue-400" />
                    <span className="text-white font-medium">Online</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Order Notes (Optional)
                </label>
                <textarea
                  name="notes"
                  rows={3}
                  placeholder="Any special instructions..."
                  className="w-full p-3 bg-gray-700 rounded-lg text-white outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full bg-yellow-400 text-gray-900 font-bold py-4 rounded-lg hover:bg-yellow-300 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? 'Placing Order...' : `Place Order - $${totalPrice.toFixed(2)}`}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-700 rounded-lg">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <p className="text-white font-medium">{item.name}</p>
                    <p className="text-sm text-gray-400">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-yellow-400 font-bold">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-700 pt-4 space-y-2">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between text-white text-xl font-bold pt-2 border-t border-gray-700">
                <span>Total</span>
                <span className="text-yellow-400">${totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

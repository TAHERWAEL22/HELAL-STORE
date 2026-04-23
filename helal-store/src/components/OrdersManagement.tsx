'use client';

import { useState, useEffect, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Order, OrderStatus } from '@/types/order';
import { updateOrderStatus, deleteOrder } from '@/app/actions/order';
import { supabase } from '@/utils/supabase/client';
import { useNotificationSound, showOrderNotification } from './OrderNotification';
import { Package, Clock, Truck, CheckCircle, XCircle, Trash2, Eye, ChevronDown } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

interface OrdersManagementProps {
  initialOrders: Order[];
}

export default function OrdersManagement({ initialOrders }: OrdersManagementProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const playNotificationSound = useNotificationSound();

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('orders-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders'
        },
        (payload) => {
          const newOrder = payload.new as Order;
          console.log('🔔 New order received:', newOrder.order_number);
          
          // Add to orders list
          setOrders((prev) => [newOrder, ...prev]);
          
          // Show notification with sound
          showOrderNotification(newOrder, playNotificationSound);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders'
        },
        (payload) => {
          const updatedOrder = payload.new as Order;
          console.log('📝 Order updated:', updatedOrder.order_number);
          
          // Update order in list
          setOrders((prev) =>
            prev.map((order) =>
              order.id === updatedOrder.id ? updatedOrder : order
            )
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'orders'
        },
        (payload) => {
          const deletedOrder = payload.old as Order;
          console.log('🗑️ Order deleted:', deletedOrder.id);
          
          // Remove from list
          setOrders((prev) => prev.filter((order) => order.id !== deletedOrder.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [playNotificationSound]);

  // Handle status change
  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    startTransition(async () => {
      const result = await updateOrderStatus(orderId, newStatus);
      if (result.success) {
        toast.success(result.message || 'Status updated');
      } else {
        toast.error(result.error || 'Failed to update status');
      }
    });
  };

  // Handle delete
  const handleDelete = async (orderId: string, orderNumber: string) => {
    if (!confirm(`Are you sure you want to delete order ${orderNumber}?`)) {
      return;
    }

    startTransition(async () => {
      const result = await deleteOrder(orderId);
      if (result.success) {
        toast.success(result.message || 'Order deleted');
      } else {
        toast.error(result.error || 'Failed to delete order');
      }
    });
  };

  // Get status icon and color
  const getStatusDisplay = (status: OrderStatus) => {
    switch (status) {
      case 'Pending':
        return { icon: Clock, color: 'text-yellow-500 bg-yellow-500/10', label: 'Pending' };
      case 'Preparing':
        return { icon: Package, color: 'text-blue-500 bg-blue-500/10', label: 'Preparing' };
      case 'Shipped':
        return { icon: Truck, color: 'text-purple-500 bg-purple-500/10', label: 'Shipped' };
      case 'Delivered':
        return { icon: CheckCircle, color: 'text-green-500 bg-green-500/10', label: 'Delivered' };
      case 'Cancelled':
        return { icon: XCircle, color: 'text-red-500 bg-red-500/10', label: 'Cancelled' };
    }
  };

  // Calculate statistics
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'Pending').length,
    preparing: orders.filter(o => o.status === 'Preparing').length,
    shipped: orders.filter(o => o.status === 'Shipped').length,
    totalRevenue: orders.reduce((sum, o) => sum + o.total_price, 0)
  };

  return (
    <div>
      <Toaster position="top-right" />
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-xl shadow-lg">
          <h3 className="text-white text-sm font-semibold mb-1">Total Orders</h3>
          <p className="text-3xl font-bold text-white">{stats.total}</p>
        </div>
        
        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-4 rounded-xl shadow-lg">
          <h3 className="text-gray-900 text-sm font-semibold mb-1">Pending</h3>
          <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-4 rounded-xl shadow-lg">
          <h3 className="text-white text-sm font-semibold mb-1">Preparing</h3>
          <p className="text-3xl font-bold text-white">{stats.preparing}</p>
        </div>
        
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-4 rounded-xl shadow-lg">
          <h3 className="text-white text-sm font-semibold mb-1">Shipped</h3>
          <p className="text-3xl font-bold text-white">{stats.shipped}</p>
        </div>
        
        <div className="bg-gradient-to-br from-green-500 to-green-600 p-4 rounded-xl shadow-lg">
          <h3 className="text-white text-sm font-semibold mb-1">Total Revenue</h3>
          <p className="text-3xl font-bold text-white">${stats.totalRevenue.toFixed(2)}</p>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">Recent Orders</h2>
          <p className="text-sm text-gray-400 mt-1">Real-time order updates with instant notifications</p>
        </div>

        {orders.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Package size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg">No orders yet</p>
            <p className="text-sm mt-2">Orders will appear here in real-time</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-700">
            {orders.map((order) => {
              const statusDisplay = getStatusDisplay(order.status);
              const StatusIcon = statusDisplay.icon;
              const isExpanded = expandedOrder === order.id;

              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 hover:bg-gray-700/30 transition-colors"
                >
                  {/* Order Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      {/* Status Icon */}
                      <div className={`p-3 rounded-lg ${statusDisplay.color}`}>
                        <StatusIcon size={24} />
                      </div>

                      {/* Order Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-bold text-white">{order.order_number}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusDisplay.color}`}>
                            {statusDisplay.label}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400 mt-1">
                          {order.customer_name} • {order.customer_email}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(order.created_at).toLocaleString()}
                        </p>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <p className="text-2xl font-bold text-yellow-400">
                          ${order.total_price.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-400">{order.payment_method}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                        title="View details"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(order.id, order.order_number)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Delete order"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Status Dropdown */}
                  <div className="mt-3 flex items-center gap-3">
                    <label className="text-sm text-gray-400">Update Status:</label>
                    <div className="relative">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                        disabled={isPending}
                        className="appearance-none bg-gray-700 text-white px-4 py-2 pr-10 rounded-lg text-sm font-medium hover:bg-gray-600 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                    </div>
                  </div>

                  {/* Expanded Details */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-gray-700"
                      >
                        <h4 className="text-sm font-bold text-white mb-3">Order Items:</h4>
                        <div className="space-y-2">
                          {order.items.map((item, index) => (
                            <div key={index} className="flex items-center justify-between bg-gray-700/50 p-3 rounded-lg">
                              <div className="flex items-center gap-3">
                                {item.image_url && (
                                  <img
                                    src={item.image_url}
                                    alt={item.name}
                                    className="w-12 h-12 object-cover rounded-lg"
                                  />
                                )}
                                <div>
                                  <p className="text-white font-medium">{item.name}</p>
                                  <p className="text-sm text-gray-400">Quantity: {item.quantity}</p>
                                </div>
                              </div>
                              <p className="text-yellow-400 font-bold">
                                ${(item.price * item.quantity).toFixed(2)}
                              </p>
                            </div>
                          ))}
                        </div>
                        
                        {order.notes && (
                          <div className="mt-3 p-3 bg-gray-700/50 rounded-lg">
                            <p className="text-sm text-gray-400">Notes:</p>
                            <p className="text-white mt-1">{order.notes}</p>
                          </div>
                        )}

                        {order.customer_phone && (
                          <div className="mt-3">
                            <p className="text-sm text-gray-400">
                              Phone: <span className="text-white">{order.customer_phone}</span>
                            </p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

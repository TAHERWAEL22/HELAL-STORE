'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { addProduct, updateProduct, deleteProduct } from '@/app/actions/product';
import { Product } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Image as ImageIcon } from 'lucide-react';

export default function AdminDashboard({ products }: { products: Product[] }) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Product Inventory</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-yellow-400 text-gray-900 px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-yellow-300 transition-colors"
        >
          <Plus size={20} /> Add Product
        </button>
      </div>

      {/* Add Product Form */}
      {isAdding && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800 p-6 rounded-xl mb-8 border border-gray-700"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-white">New Product</h3>
            <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-white"><X /></button>
          </div>
          <form action={async (formData) => {
            await addProduct(formData);
            setIsAdding(false);
          }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="name" placeholder="Product Name" required className="p-3 bg-gray-700 rounded text-white" />
            <input name="price" type="number" step="0.01" placeholder="Price" required className="p-3 bg-gray-700 rounded text-white" />
            <input name="category" placeholder="Category" required className="p-3 bg-gray-700 rounded text-white" />
            <input name="quantity" type="number" placeholder="Quantity (Stock)" required className="p-3 bg-gray-700 rounded text-white" />
            <div className="col-span-2">
              <textarea name="description" placeholder="Description" className="w-full p-3 bg-gray-700 rounded text-white" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm text-gray-400 mb-2">Product Image</label>
              <input name="image" type="file" accept="image/*" className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-yellow-400 file:text-gray-900 hover:file:bg-yellow-300" />
            </div>
            <div className="col-span-2">
              <button type="submit" className="w-full bg-yellow-400 text-gray-900 font-bold py-3 rounded hover:bg-yellow-300">
                Save Product
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Products Table */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-700 text-gray-300 uppercase text-xs">
            <tr>
              <th className="p-4">Image</th>
              <th className="p-4">Name</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-700/50 transition-colors">
                <td className="p-4">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="w-12 h-12 object-cover rounded bg-gray-900" />
                  ) : (
                    <div className="w-12 h-12 bg-gray-700 rounded flex items-center justify-center text-gray-500"><ImageIcon size={20} /></div>
                  )}
                </td>
                <td className="p-4 font-medium text-white">{product.name}</td>
                <td className="p-4 text-yellow-400">
                  {editingId === product.id ? (
                     <form action={async (formData) => {
                         await updateProduct(product.id, formData);
                         setEditingId(null);
                     }} className="flex gap-2">
                         <input name="price" type="number" step="0.01" defaultValue={product.price} className="w-20 p-1 bg-gray-900 rounded text-white text-sm" />
                         <input name="quantity" type="number" defaultValue={product.quantity || 0} className="hidden" />
                         <button type="submit" className="text-green-400"><Save size={18} /></button>
                     </form>
                  ) : (
                      `$${product.price.toFixed(2)}`
                  )}
                </td>
                <td className="p-4">
                   {editingId === product.id ? (
                       <form action={async (formData) => {
                           await updateProduct(product.id, formData);
                           setEditingId(null);
                       }} className="flex gap-2">
                           <input name="price" type="number" step="0.01" defaultValue={product.price} className="hidden" />
                           <input name="quantity" type="number" defaultValue={product.quantity || 0} className="w-20 p-1 bg-gray-900 rounded text-white text-sm" />
                           <button type="submit" className="text-green-400"><Save size={18} /></button>
                       </form>
                   ) : (
                       <span className={product.quantity > 0 ? 'text-white' : 'text-red-400'}>{product.quantity || 0}</span>
                   )}
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${product.stock_status === 'IN_STOCK' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {product.stock_status.replace('_', ' ')}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => setEditingId(editingId === product.id ? null : product.id)} className="text-blue-400 hover:text-blue-300 p-2">
                      {editingId === product.id ? <X size={18} /> : <Edit2 size={18} />}
                    </button>
                    <form action={() => deleteProduct(product.id)}>
                      <button type="submit" className="text-red-400 hover:text-red-300 p-2">
                        <Trash2 size={18} />
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

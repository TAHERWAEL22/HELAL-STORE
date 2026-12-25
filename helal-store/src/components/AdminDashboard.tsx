'use client';

import { useState, useRef, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { addProduct, updateProduct, deleteProduct, deleteProductImage, bulkUploadProducts } from '@/app/actions/product';
import { Product } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Image as ImageIcon, Upload, XCircle, AlertTriangle, FileSpreadsheet, TrendingUp, DollarSign, Package } from 'lucide-react';
import * as XLSX from 'xlsx';
import { compressInputFile } from '@/lib/image-compress';

export default function AdminDashboard({ products }: { products: Product[] }) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingImage, setEditingImage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Shrink the photo in the browser before the form uploads it: resize the
  // longest side to 1024, then WebP at quality 0.8 (see lib/image-compress).
  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    void compressInputFile(e.currentTarget);
  };

  // Calculate analytics
  const totalStock = products.reduce((sum, p) => sum + (p.current_stock || p.quantity || 0), 0);
  const lowStockItems = products.filter(p => {
    const stock = p.current_stock !== undefined ? p.current_stock : p.quantity;
    return stock < 5 && stock > 0;
  }).length;
  
  const totalInventoryValue = products.reduce((sum, p) => {
    const stock = p.current_stock !== undefined ? p.current_stock : p.quantity;
    return sum + (p.price * stock);
  }, 0);

  const totalSold = products.reduce((sum, p) => sum + (p.sold_quantity || 0), 0);
  
  const totalInitialStock = products.reduce((sum, p) => sum + (p.initial_stock || p.quantity || 0), 0);
  const stockUsagePercentage = totalInitialStock > 0 ? ((totalSold / totalInitialStock) * 100).toFixed(1) : '0';

  // Handle bulk upload
  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadStatus('Processing file...');

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      setUploadStatus(`Found ${jsonData.length} rows. Uploading...`);

      // Convert to FormData format
      const formData = new FormData();
      formData.append('data', JSON.stringify(jsonData));

      startTransition(async () => {
        const result = await bulkUploadProducts(formData);
        if (result.success) {
          // Display detailed success message
          const summary = result.summary;
          let message = result.message || `✅ Successfully uploaded ${summary?.successful || 0} products!`;
          
          // Add details if available
          if (result.details?.errors && result.details.errors.length > 0) {
            message += `\n\nErrors:\n${result.details.errors.join('\n')}`;
            if (result.details.moreErrors) {
              message += `\n${result.details.moreErrors}`;
            }
          }
          
          if (result.details?.skipped && result.details.skipped.length > 0) {
            message += `\n\nSkipped (duplicates):\n${result.details.skipped.join('\n')}`;
            if (result.details.moreSkipped) {
              message += `\n${result.details.moreSkipped}`;
            }
          }
          
          setUploadStatus(message);
          setTimeout(() => setUploadStatus(''), 10000); // Show for 10 seconds
        } else {
          // Display detailed error message
          let errorMsg = `❌ ${result.error || 'Upload failed'}`;
          
          if (result.summary) {
            errorMsg += `\n\nSummary: ${result.summary.total} total rows, ${result.summary.successful} successful, ${result.summary.failed} failed, ${result.summary.skipped} skipped`;
          }
          
          if (result.details?.errors && result.details.errors.length > 0) {
            errorMsg += `\n\nErrors:\n${result.details.errors.join('\n')}`;
            if (result.details.moreErrors) {
              errorMsg += `\n${result.details.moreErrors}`;
            }
          }
          
          setUploadStatus(errorMsg);
        }
      });

    } catch (error) {
      setUploadStatus('❌ Failed to process file. Please check the format.');
      console.error('Upload error:', error);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-yellow-400">Advanced Inventory Management</h1>
          <p className="text-gray-400 mt-1">Real-time analytics and bulk operations</p>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-900 font-semibold">Total Products</h3>
            <Package className="text-gray-900" size={24} />
          </div>
          <p className="text-4xl font-bold text-gray-900">{products.length}</p>
        </div>
        
        <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-900 font-semibold">Inventory Value</h3>
            <DollarSign className="text-gray-900" size={24} />
          </div>
          <p className="text-4xl font-bold text-gray-900">${totalInventoryValue.toFixed(2)}</p>
          <p className="text-sm text-gray-800 mt-1">{totalStock} items in stock</p>
        </div>
        
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-white font-semibold">Stock Usage</h3>
            <TrendingUp className="text-white" size={24} />
          </div>
          <p className="text-4xl font-bold text-white">{stockUsagePercentage}%</p>
          <p className="text-sm text-blue-100 mt-1">{totalSold} items sold</p>
        </div>
        
        <div className="bg-gradient-to-br from-red-500 to-red-600 p-6 rounded-xl shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <AlertTriangle size={20} />
              Low Stock Alert
            </h3>
          </div>
          <p className="text-4xl font-bold text-white">{lowStockItems}</p>
          <p className="text-sm text-red-100 mt-1">Items need restock</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-white">Product Inventory</h2>
        <div className="flex gap-3">
          {/* Bulk Upload Button */}
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleBulkUpload}
              className="hidden"
              id="bulk-upload"
            />
            <label
              htmlFor="bulk-upload"
              className="bg-blue-500 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-600 transition-colors shadow-lg cursor-pointer"
            >
              <FileSpreadsheet size={20} /> Bulk Upload (Excel/CSV)
            </label>
          </div>
          
          <button
            onClick={() => setIsAdding(true)}
            className="bg-yellow-400 text-gray-900 px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-yellow-300 transition-colors shadow-lg"
          >
            <Plus size={20} /> Add Product
          </button>
        </div>
      </div>

      {/* Upload Status */}
      {uploadStatus && (
        <div className={`mb-6 p-4 rounded-lg ${uploadStatus.includes('✅') ? 'bg-green-500/20 text-green-400 border border-green-500/30' : uploadStatus.includes('❌') ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>
          <pre className="whitespace-pre-wrap font-sans text-sm">{uploadStatus}</pre>
        </div>
      )}

      {/* Add Product Form */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-8"
          >
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-yellow-400">Add New Product</h3>
                <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>
              <form action={async (formData) => {
                startTransition(async () => {
                  await addProduct(formData);
                  setIsAdding(false);
                });
              }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  name="name" 
                  placeholder="Product Name (e.g., Cotton T-Shirt)" 
                  required 
                  className="p-3 bg-gray-700 rounded-lg text-white outline-none focus:ring-2 focus:ring-yellow-400" 
                />
                <input 
                  name="price" 
                  type="number" 
                  step="0.01" 
                  placeholder="Price (e.g., 29.99)" 
                  required 
                  className="p-3 bg-gray-700 rounded-lg text-white outline-none focus:ring-2 focus:ring-yellow-400" 
                />
                <input 
                  name="category" 
                  placeholder="Category (e.g., T-Shirts, Jeans)" 
                  required 
                  className="p-3 bg-gray-700 rounded-lg text-white outline-none focus:ring-2 focus:ring-yellow-400" 
                />
                <input 
                  name="initial_stock" 
                  type="number" 
                  placeholder="Initial Stock Quantity" 
                  required 
                  className="p-3 bg-gray-700 rounded-lg text-white outline-none focus:ring-2 focus:ring-yellow-400" 
                />
                <div className="col-span-2">
                  <textarea 
                    name="description" 
                    placeholder="Product Description" 
                    rows={3}
                    className="w-full p-3 bg-gray-700 rounded-lg text-white outline-none focus:ring-2 focus:ring-yellow-400" 
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-gray-400 mb-2 flex items-center gap-2">
                    <Upload size={16} /> Product Image
                  </label>
                  <input 
                    name="image" 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImagePick}
                    className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-yellow-400 file:text-gray-900 hover:file:bg-yellow-300 cursor-pointer" 
                  />
                </div>
                <div className="col-span-2">
                  <button 
                    type="submit" 
                    disabled={isPending}
                    className="w-full bg-yellow-400 text-gray-900 font-bold py-3 rounded-lg hover:bg-yellow-300 transition-colors shadow-lg disabled:opacity-50"
                  >
                    {isPending ? 'Saving...' : 'Save Product'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Products Table */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-700 text-gray-300 uppercase text-xs">
              <tr>
                <th className="p-4">Image</th>
                <th className="p-4">Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Initial Stock</th>
                <th className="p-4">Current Stock</th>
                <th className="p-4">Sold</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {products.map((product) => {
                const currentStock = product.current_stock !== undefined ? product.current_stock : product.quantity;
                const initialStock = product.initial_stock || product.quantity;
                const soldQty = product.sold_quantity || 0;
                
                return (
                  <tr key={product.id} className="hover:bg-gray-700/50 transition-colors">
                    <td className="p-4">
                      <div className="relative group">
                        {product.image_url ? (
                          <>
                            <img 
                              src={product.image_url} 
                              alt={product.name} 
                              className="w-16 h-16 object-cover rounded-lg bg-gray-900 shadow-md" 
                            />
                            {editingImage === product.id && (
                              <div className="absolute inset-0 bg-black/80 rounded-lg flex items-center justify-center">
                                <form action={async () => {
                                  startTransition(async () => {
                                    await deleteProductImage(product.id);
                                    setEditingImage(null);
                                  });
                                }}>
                                  <button type="submit" className="text-red-400 hover:text-red-300">
                                    <XCircle size={24} />
                                  </button>
                                </form>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center text-gray-500">
                            <ImageIcon size={24} />
                          </div>
                        )}
                        <button
                          onClick={() => setEditingImage(editingImage === product.id ? null : product.id)}
                          className="absolute -top-1 -right-1 bg-yellow-400 text-gray-900 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Edit2 size={12} />
                        </button>
                      </div>
                      {editingImage === product.id && (
                        <form action={async (formData) => {
                          startTransition(async () => {
                            await updateProduct(product.id, formData);
                            setEditingImage(null);
                          });
                        }} className="mt-2">
                          <input 
                            name="image" 
                            type="file" 
                            accept="image/*" 
                            onChange={handleImagePick}
                            className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-yellow-400 file:text-gray-900" 
                          />
                          <button type="submit" className="mt-1 text-xs bg-green-500 px-2 py-1 rounded hover:bg-green-600">
                            Upload
                          </button>
                        </form>
                      )}
                    </td>
                    <td className="p-4 font-medium text-white">{product.name}</td>
                    <td className="p-4 text-gray-400">{product.category}</td>
                    <td className="p-4 text-yellow-400 font-semibold">
                      {editingId === product.id ? (
                        <form action={async (formData) => {
                          startTransition(async () => {
                            await updateProduct(product.id, formData);
                            setEditingId(null);
                          });
                        }} className="flex gap-2 items-center">
                          <span className="text-gray-400">$</span>
                          <input 
                            name="price" 
                            type="number" 
                            step="0.01" 
                            defaultValue={product.price} 
                            className="w-24 p-2 bg-gray-900 rounded text-white text-sm outline-none focus:ring-2 focus:ring-yellow-400" 
                          />
                          <button type="submit" className="text-green-400 hover:text-green-300">
                            <Save size={18} />
                          </button>
                        </form>
                      ) : (
                        <span>${product.price.toFixed(2)}</span>
                      )}
                    </td>
                    <td className="p-4 text-gray-300 font-semibold">{initialStock}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {editingId === product.id ? (
                          <form action={async (formData) => {
                            startTransition(async () => {
                              await updateProduct(product.id, formData);
                              setEditingId(null);
                            });
                          }} className="flex gap-2 items-center">
                            <input 
                              name="current_stock" 
                              type="number" 
                              defaultValue={currentStock} 
                              className="w-20 p-2 bg-gray-900 rounded text-white text-sm outline-none focus:ring-2 focus:ring-yellow-400" 
                            />
                            <button type="submit" className="text-green-400 hover:text-green-300">
                              <Save size={18} />
                            </button>
                          </form>
                        ) : (
                          <>
                            <span className={`font-semibold ${currentStock < 5 ? 'text-red-400' : 'text-white'}`}>
                              {currentStock}
                            </span>
                            {currentStock < 5 && currentStock > 0 && (
                              <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse flex items-center gap-1">
                                <AlertTriangle size={12} />
                                LOW
                              </span>
                            )}
                            {currentStock === 0 && (
                              <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                                <X size={12} />
                                OUT
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-blue-400 font-semibold">{soldQty}</span>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        product.stock_status === 'IN_STOCK' 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {product.stock_status === 'IN_STOCK' ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => setEditingId(editingId === product.id ? null : product.id)} 
                          className={`p-2 rounded-lg transition-colors ${
                            editingId === product.id 
                              ? 'bg-gray-700 text-gray-400' 
                              : 'text-blue-400 hover:bg-blue-500/10'
                          }`}
                          title={editingId === product.id ? 'Cancel editing' : 'Edit price and stock'}
                        >
                          {editingId === product.id ? <X size={18} /> : <Edit2 size={18} />}
                        </button>
                        <form action={async () => {
                          if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
                            startTransition(async () => {
                              await deleteProduct(product.id);
                            });
                          }
                        }}>
                          <button 
                            type="submit" 
                            className="text-red-400 hover:bg-red-500/10 p-2 rounded-lg transition-colors"
                            title="Delete product"
                          >
                            <Trash2 size={18} />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {products.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <ImageIcon size={48} className="mx-auto mb-4 opacity-50" />
          <p className="text-lg">No products yet. Add your first product or use bulk upload!</p>
        </div>
      )}
    </div>
  );
}

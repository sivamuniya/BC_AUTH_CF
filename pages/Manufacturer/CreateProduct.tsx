import React, { useState } from 'react';
import { createProduct } from '../../services/blockchain';
import { Product } from '../../types';
import { QrCode, Printer, Download, Sparkles, Box, Calendar, Tag, Layers } from 'lucide-react';

const CreateProduct: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    batchNumber: '',
    category: 'Electronics',
    manufactureDate: new Date().toISOString().split('T')[0],
  });

  const [createdProduct, setCreatedProduct] = useState<Product | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const product = createProduct({
        ...formData,
        manufactureDate: formData.manufactureDate
    });
    setCreatedProduct(product);
  };

  const reset = () => {
    setCreatedProduct(null);
    setFormData({
        name: '',
        sku: '',
        batchNumber: '',
        category: 'Electronics',
        manufactureDate: new Date().toISOString().split('T')[0],
    })
  }

  const qrImageUrl = createdProduct 
    ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(createdProduct.qrCodeUrl)}`
    : '';

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Production Line</h1>
          <p className="text-slate-500 mt-2">Register new inventory on the secure ledger.</p>
        </div>
        {createdProduct && (
            <button onClick={reset} className="mt-4 md:mt-0 px-6 py-2.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200">
                Register Another Unit
            </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className={`lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-all duration-500 ${createdProduct ? 'opacity-50 pointer-events-none grayscale-[0.5]' : ''}`}>
           <div className="p-6 border-b border-slate-50 bg-slate-50/50">
                <h2 className="font-bold text-slate-800 flex items-center">
                    <Box className="w-5 h-5 mr-2 text-indigo-500" />
                    Product Details
                </h2>
           </div>
           <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Product Name</label>
                        <input
                            type="text"
                            name="name"
                            required
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-300"
                            placeholder="e.g. Quantum Processor X1"
                            value={formData.name}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">SKU</label>
                        <div className="relative">
                            <Tag className="absolute left-4 top-3.5 w-5 h-5 text-slate-300" />
                            <input
                                type="text"
                                name="sku"
                                required
                                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium font-mono text-slate-700"
                                placeholder="PROD-001"
                                value={formData.sku}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Batch Number</label>
                        <div className="relative">
                            <Layers className="absolute left-4 top-3.5 w-5 h-5 text-slate-300" />
                            <input
                                type="text"
                                name="batchNumber"
                                required
                                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium font-mono text-slate-700"
                                placeholder="BATCH-2024-X"
                                value={formData.batchNumber}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Category</label>
                        <select
                            name="category"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-700 bg-white"
                            value={formData.category}
                            onChange={handleChange}
                        >
                            <option value="Electronics">Electronics</option>
                            <option value="Pharmaceuticals">Pharmaceuticals</option>
                            <option value="Luxury Goods">Luxury Goods</option>
                            <option value="Food & Beverage">Food & Beverage</option>
                        </select>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">Manufacture Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-slate-300" />
                            <input
                                type="date"
                                name="manufactureDate"
                                required
                                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all font-medium text-slate-700"
                                value={formData.manufactureDate}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>
                
                <div className="pt-4">
                    <button
                        type="submit"
                        className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center space-x-2 group"
                    >
                        <Sparkles className="w-5 h-5 group-hover:animate-spin" />
                        <span>Mint Product Token</span>
                    </button>
                </div>
           </form>
        </div>

        {/* Preview / Result Section */}
        <div className="lg:col-span-1">
            {!createdProduct ? (
                <div className="h-full bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                        <QrCode className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="font-bold text-slate-400">QR Preview</h3>
                    <p className="text-sm text-slate-400 mt-2">Fill the details to generate a unique blockchain identity.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-xl shadow-indigo-500/10 overflow-hidden border border-indigo-100 animate-in zoom-in duration-300">
                    <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white text-center">
                        <div className="bg-white/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
                            <QrCode className="w-6 h-6 text-white" />
                        </div>
                        <h3 className="font-bold text-lg">Asset Registered</h3>
                        <p className="text-indigo-100 text-sm opacity-80">ID: {createdProduct.id.substring(0, 8)}...</p>
                    </div>
                    
                    <div className="p-6 flex flex-col items-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-repeat">
                        <div className="bg-white p-3 rounded-xl shadow-lg mb-6 border border-slate-100">
                            <img src={qrImageUrl} alt="QR" className="w-48 h-48 object-contain mix-blend-multiply" />
                        </div>
                        
                        <div className="w-full space-y-3 mb-6">
                            <div className="flex justify-between text-sm border-b border-dashed border-slate-200 pb-2">
                                <span className="text-slate-500">Item</span>
                                <span className="font-bold text-slate-900">{createdProduct.name}</span>
                            </div>
                            <div className="flex justify-between text-sm border-b border-dashed border-slate-200 pb-2">
                                <span className="text-slate-500">SKU</span>
                                <span className="font-mono text-slate-700">{createdProduct.sku}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Date</span>
                                <span className="text-slate-700">{createdProduct.manufactureDate}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 w-full">
                            <button className="flex items-center justify-center px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm font-medium">
                                <Printer className="w-4 h-4 mr-2" /> Print Label
                            </button>
                            <button className="flex items-center justify-center px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-medium">
                                <Download className="w-4 h-4 mr-2" /> Download
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default CreateProduct;
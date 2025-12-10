import React, { useEffect, useState } from 'react';
import { getAllProducts, updateProductStatus } from '../../services/blockchain';
import { Product, ProductStatus, UserRole } from '../../types';
import { Check, X, ClipboardCheck, ArrowRight, Search, Filter, ScanLine, Box, Calendar, Layers } from 'lucide-react';
import QRScanner from '../../components/QRScanner';
import Modal from '../../components/Modal';
import { toast } from '../../services/toast';

const QualityCheck: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    refreshList();
  }, []);

  const refreshList = () => {
    setProducts(getAllProducts().filter(p => p.currentStatus === ProductStatus.CREATED));
  };

  const handleDecision = (productId: string, passed: boolean) => {
    setLoadingId(productId);
    // If we are in the modal view, close it after a slight delay for effect
    setTimeout(() => {
        updateProductStatus(
            productId,
            passed ? ProductStatus.QUALITY_PASSED : ProductStatus.QUALITY_REJECTED,
            passed ? 'QC_APPROVE' : 'QC_REJECT',
            UserRole.QUALITY_INSPECTOR,
            passed ? UserRole.DISTRIBUTOR : UserRole.MANUFACTURER,
            { note: passed ? 'Standard checks passed' : 'Packaging defect found' }
        );
        refreshList();
        setLoadingId(null);
        setInspectedProduct(null); 
        if (passed) {
            toast.success("Quality Check Passed. Unit forwarded.");
        } else {
            toast.error("Unit Rejected. Returned to manufacturer.");
        }
    }, 600);
  };

  const handleScan = (data: string) => {
      let productId = data;
      // Handle URL format if scanned from generated QR
      if (data.includes('/verify/')) {
          productId = data.split('/verify/')[1];
      }

      const found = products.find(p => p.id === productId);
      
      if (found) {
          toast.success("Product Found: Ready for inspection");
          setIsScannerOpen(false);
          // Small delay to allow scanner modal to close smoothly before opening inspection
          setTimeout(() => setInspectedProduct(found), 300);
      } else {
          toast.error("Scan Failed: Product not found in QC queue");
          setIsScannerOpen(false);
      }
  };

  return (
    <div className="animate-in fade-in duration-500 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-2">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Quality Assurance</h1>
                <p className="text-slate-500 mt-2">Validate production batches before distribution.</p>
            </div>
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
                <div className="relative hidden md:block">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search SKU..." 
                        className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 w-64"
                    />
                </div>
                <button 
                    onClick={() => setIsScannerOpen(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20 font-bold"
                >
                    <ScanLine className="w-5 h-5" />
                    <span>Scan Unit</span>
                </button>
            </div>
        </div>

        <div className="bg-white shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] rounded-2xl border border-slate-100 overflow-hidden">
            {products.length === 0 ? (
                <div className="p-16 text-center flex flex-col items-center justify-center">
                    <div className="bg-emerald-50 p-6 rounded-full mb-6 animate-pulse">
                        <ClipboardCheck className="h-10 w-10 text-emerald-500" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">All Clear!</h3>
                    <p className="text-slate-500 max-w-sm">There are no pending products requiring inspection at this time.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50/80 text-xs uppercase font-bold text-slate-400 tracking-wider">
                            <tr>
                                <th className="px-8 py-5">Product Details</th>
                                <th className="px-8 py-5">Batch ID</th>
                                <th className="px-8 py-5">Manufactured</th>
                                <th className="px-8 py-5">Category</th>
                                <th className="px-8 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {products.map(product => (
                                <tr key={product.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-8 py-5">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-900 text-base">{product.name}</span>
                                            <span className="text-xs text-slate-400 font-mono mt-0.5">{product.sku}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-800 font-mono border border-slate-200">
                                            {product.batchNumber}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-sm text-slate-500 font-medium">
                                        {new Date(product.manufactureDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className="text-sm text-slate-600">{product.category}</span>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <div className="flex justify-end items-center space-x-3 opacity-90 group-hover:opacity-100 transition-opacity">
                                            {loadingId === product.id ? (
                                                <span className="text-sm text-indigo-500 font-medium animate-pulse">Processing...</span>
                                            ) : (
                                                <>
                                                    <button 
                                                        onClick={() => handleDecision(product.id, false)}
                                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Quick Reject"
                                                    >
                                                        <X className="w-5 h-5" />
                                                    </button>
                                                    <button 
                                                        onClick={() => setInspectedProduct(product)}
                                                        className="flex items-center space-x-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-indigo-600 transition-all shadow-md"
                                                    >
                                                        <span className="text-sm font-bold">Inspect</span>
                                                        <ArrowRight className="w-4 h-4" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>

        {/* QR Scanner Modal */}
        <Modal
            isOpen={isScannerOpen}
            onClose={() => setIsScannerOpen(false)}
            title="Scan Product Label"
        >
            <QRScanner onScan={handleScan} />
        </Modal>

        {/* Inspection Decision Modal */}
        {inspectedProduct && (
            <Modal
                isOpen={!!inspectedProduct}
                onClose={() => setInspectedProduct(null)}
                title="Quality Inspection"
            >
                <div className="p-6">
                    <div className="flex items-start space-x-4 mb-6">
                        <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100">
                            <Box className="w-8 h-8 text-indigo-500" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-slate-900">{inspectedProduct.name}</h3>
                            <div className="flex flex-wrap gap-2 mt-2">
                                <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-600 flex items-center">
                                    <Layers className="w-3 h-3 mr-1" />
                                    {inspectedProduct.batchNumber}
                                </span>
                                <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-600 flex items-center">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {inspectedProduct.manufactureDate}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Inspection Checklist</p>
                        <div className="flex items-center space-x-3 text-sm text-slate-700">
                            <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex items-center justify-center">
                                <div className="w-2.5 h-2.5 bg-slate-300 rounded-full"></div>
                            </div>
                            <span>Packaging integrity verified</span>
                        </div>
                        <div className="flex items-center space-x-3 text-sm text-slate-700">
                             <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex items-center justify-center">
                                <div className="w-2.5 h-2.5 bg-slate-300 rounded-full"></div>
                            </div>
                            <span>Labeling and SKU match</span>
                        </div>
                        <div className="flex items-center space-x-3 text-sm text-slate-700">
                             <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex items-center justify-center">
                                <div className="w-2.5 h-2.5 bg-slate-300 rounded-full"></div>
                            </div>
                            <span>Physical damage check</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-8">
                         <button 
                            onClick={() => handleDecision(inspectedProduct.id, false)}
                            className="flex items-center justify-center space-x-2 py-3.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-bold transition-colors"
                        >
                            <X className="w-5 h-5" />
                            <span>Reject Unit</span>
                        </button>
                        <button 
                            onClick={() => handleDecision(inspectedProduct.id, true)}
                            className="flex items-center justify-center space-x-2 py-3.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-bold shadow-lg shadow-emerald-500/20 transition-colors"
                        >
                            <Check className="w-5 h-5" />
                            <span>Pass QC</span>
                        </button>
                    </div>
                </div>
            </Modal>
        )}
    </div>
  );
};

export default QualityCheck;
import React, { useEffect, useState } from 'react';
import { getAllProducts, updateProductStatus } from '../../services/blockchain';
import { Product, ProductStatus, UserRole } from '../../types';
import { Truck, ScanLine, PackageCheck, MapPin, Calendar, ArrowRight, FileText, Box, Barcode } from 'lucide-react';
import QRScanner from '../../components/QRScanner';
import Modal from '../../components/Modal';
import { toast } from '../../services/toast';

const DistributorView: React.FC = () => {
  const [inventory, setInventory] = useState<Product[]>([]);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    refreshInventory();
  }, []);

  const refreshInventory = () => {
      setInventory(getAllProducts().filter(p => p.currentOwnerRole === UserRole.DISTRIBUTOR));
  }

  const handleScan = (data: string) => {
      let productId = data;
      if (data.includes('/verify/')) {
          productId = data.split('/verify/')[1];
      }

      const product = inventory.find(p => p.id === productId);

      if (product) {
          toast.success("Unit Identified. Preparing manifest.");
          setIsScanModalOpen(false);
          // Delay to allow modal transition
          setTimeout(() => setSelectedProduct(product), 300);
      } else {
          toast.error("Unit not found in current inventory.");
          setIsScanModalOpen(false);
      }
  };

  const executeDispatch = () => {
    if (!selectedProduct) return;
    
    setIsProcessing(true);
    
    // Simulate API delay for label generation
    setTimeout(() => {
        updateProductStatus(
            selectedProduct.id,
            ProductStatus.IN_RETAIL,
            'SHIP_TO_RETAILER',
            UserRole.DISTRIBUTOR,
            UserRole.RETAILER,
            { 
                carrier: 'ChainLogistics Express', 
                trackingId: 'TRK-' + Math.floor(Math.random() * 1000000),
                weight: '2.5kg',
                destination: 'Retail Branch #402'
            }
        );
        refreshInventory();
        setIsProcessing(false);
        setSelectedProduct(null);
        toast.success("Dispatch Manifest Created");
    }, 1500);
  };

  return (
    <div className="animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-indigo-900 rounded-3xl p-8 text-white shadow-xl shadow-indigo-900/20 relative overflow-hidden">
             {/* Abstract BG */}
             <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>

            <div className="relative z-10">
                <h1 className="text-3xl font-bold">Logistics Command</h1>
                <p className="text-indigo-200 mt-2">Manage dispatch and fulfillment operations.</p>
                <div className="flex mt-4 space-x-4 text-sm font-medium text-indigo-300">
                    <span className="flex items-center"><PackageCheck className="w-4 h-4 mr-1" /> {inventory.length} In-Stock</span>
                    <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" /> Regional Hub 1</span>
                </div>
            </div>
            <button 
                onClick={() => setIsScanModalOpen(true)}
                className="relative z-10 mt-6 md:mt-0 bg-white text-indigo-900 px-6 py-3 rounded-xl flex items-center space-x-2 hover:bg-indigo-50 transition-colors font-bold shadow-lg"
            >
                <ScanLine className="w-5 h-5" />
                <span>Scan to Dispatch</span>
            </button>
        </div>

        <div className="space-y-4">
            {inventory.length === 0 ? (
                 <div className="bg-white p-16 text-center rounded-2xl border border-dashed border-slate-300">
                    <Truck className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-700">All Units Dispatched</h3>
                    <p className="text-slate-500">Distribution center inventory is currently empty.</p>
                 </div>
            ) : (
                inventory.map(product => (
                    <div key={product.id} className="group bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-indigo-100 transition-all duration-300 flex flex-col md:flex-row items-center justify-between">
                        <div className="flex items-center space-x-6 w-full md:w-auto">
                            <div className="h-16 w-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shadow-inner">
                                <PackageCheck className="h-8 w-8" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">{product.name}</h3>
                                <div className="flex items-center text-sm text-slate-500 mt-1 space-x-4">
                                    <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">{product.sku}</span>
                                    <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {product.manufactureDate}</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-6 mt-6 md:mt-0 w-full md:w-auto justify-end border-t md:border-t-0 border-slate-100 pt-4 md:pt-0">
                            <div className="text-right hidden md:block">
                                <span className="block text-xs uppercase text-slate-400 font-bold tracking-wider">Status</span>
                                <span className="text-sm font-semibold text-emerald-600">Ready for Transit</span>
                            </div>
                            <button 
                                onClick={() => setSelectedProduct(product)}
                                className="w-full md:w-auto flex items-center justify-center space-x-2 bg-slate-900 text-white px-6 py-3 rounded-xl hover:bg-indigo-600 transition-colors shadow-lg shadow-slate-200"
                            >
                                <FileText className="h-5 w-5" />
                                <span>Manifest</span>
                                <ArrowRight className="w-4 h-4 ml-1 opacity-50 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                ))
            )}
        </div>

        {/* Scanner Modal */}
        <Modal 
            isOpen={isScanModalOpen} 
            onClose={() => setIsScanModalOpen(false)} 
            title="Scan Unit for Dispatch"
        >
            <QRScanner onScan={handleScan} />
        </Modal>

        {/* Manifest / Shipping Label Modal */}
        {selectedProduct && (
            <Modal
                isOpen={!!selectedProduct}
                onClose={() => setSelectedProduct(null)}
                title="Generate Dispatch Manifest"
            >
                <div className="p-6">
                    {/* Shipping Label Preview */}
                    <div className="bg-white border-2 border-slate-900 rounded-lg p-4 mb-6 font-mono text-sm relative overflow-hidden">
                         <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4 mb-4">
                             <div>
                                 <span className="block font-bold text-xl tracking-tighter">ChainExpress</span>
                                 <span className="text-xs">PRIORITY OVERNIGHT</span>
                             </div>
                             <div className="text-right">
                                 <h1 className="text-4xl font-bold text-slate-900">R1</h1>
                             </div>
                         </div>
                         
                         <div className="grid grid-cols-2 gap-4 mb-4">
                             <div>
                                 <span className="text-[10px] uppercase text-slate-500 block">Ship From:</span>
                                 <p className="font-bold">Regional Hub 1</p>
                                 <p className="text-xs">404 Blockchain Blvd</p>
                             </div>
                             <div>
                                 <span className="text-[10px] uppercase text-slate-500 block">Ship To:</span>
                                 <p className="font-bold">Retail Network</p>
                                 <p className="text-xs">Store ID #402</p>
                             </div>
                         </div>

                         <div className="border-t-2 border-slate-900 pt-4 flex items-center justify-between">
                             <div>
                                 <span className="block font-bold">{selectedProduct.sku}</span>
                                 <span className="text-xs">{selectedProduct.name}</span>
                             </div>
                             <div className="h-12 w-32 bg-slate-900/10 flex items-center justify-center">
                                 <Barcode className="w-24 h-8 text-slate-900" />
                             </div>
                         </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between text-sm text-slate-600 border-b border-slate-100 pb-2">
                            <span>Weight</span>
                            <span className="font-bold">2.50 KG</span>
                        </div>
                        <div className="flex justify-between text-sm text-slate-600 border-b border-slate-100 pb-2">
                            <span>Service</span>
                            <span className="font-bold">Standard Ground</span>
                        </div>
                    </div>

                    <button 
                        onClick={executeDispatch}
                        disabled={isProcessing}
                        className="w-full mt-6 bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isProcessing ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                <span>Generating Label...</span>
                            </>
                        ) : (
                            <>
                                <Truck className="w-5 h-5" />
                                <span>Confirm Dispatch</span>
                            </>
                        )}
                    </button>
                </div>
            </Modal>
        )}
    </div>
  );
};

export default DistributorView;
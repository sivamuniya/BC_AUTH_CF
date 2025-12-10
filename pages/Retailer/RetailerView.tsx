import React, { useEffect, useState } from 'react';
import { getAllProducts, updateProductStatus } from '../../services/blockchain';
import { Product, ProductStatus, UserRole } from '../../types';
import { ShoppingBag, CreditCard, ScanLine, Tag, Search, DollarSign, Receipt, CheckCircle, Printer } from 'lucide-react';
import QRScanner from '../../components/QRScanner';
import Modal from '../../components/Modal';
import { toast } from '../../services/toast';

const RetailerView: React.FC = () => {
  const [inventory, setInventory] = useState<Product[]>([]);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [transactionState, setTransactionState] = useState<'IDLE' | 'PROCESSING' | 'COMPLETED'>('IDLE');

  useEffect(() => {
    refreshInventory();
  }, []);

  const refreshInventory = () => {
    setInventory(getAllProducts().filter(p => p.currentOwnerRole === UserRole.RETAILER && p.currentStatus === ProductStatus.IN_RETAIL));
  }

  const handleScan = (data: string) => {
    let productId = data;
    if (data.includes('/verify/')) {
        productId = data.split('/verify/')[1];
    }
    const product = inventory.find(p => p.id === productId);

    if (product) {
        toast.success("Item Added to Checkout");
        setIsScanModalOpen(false);
        setTimeout(() => {
            setSelectedProduct(product);
            setTransactionState('IDLE');
        }, 300);
    } else {
        toast.error("Item not found or already sold.");
        setIsScanModalOpen(false);
    }
  };

  const processSale = () => {
      if (!selectedProduct) return;
      
      setTransactionState('PROCESSING');
      
      setTimeout(() => {
        updateProductStatus(
            selectedProduct.id,
            ProductStatus.SOLD,
            'SALE_TO_CUSTOMER',
            UserRole.RETAILER,
            'END_USER', 
            { storeLocation: 'New York Branch', price: 99.99, transactionId: 'TX-' + Date.now() }
        );
        refreshInventory();
        setTransactionState('COMPLETED');
        toast.success("Payment Processed Successfully");
      }, 2000);
  };

  const closeCheckout = () => {
      setSelectedProduct(null);
      setTransactionState('IDLE');
  };

  return (
    <div className="animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-end mb-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Retail Floor</h1>
                <p className="text-slate-500 mt-2">Inventory management and Point of Sale.</p>
            </div>
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
                <div className="relative hidden md:block">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Look up item..." 
                        className="pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none w-64"
                    />
                </div>
                <button 
                    onClick={() => setIsScanModalOpen(true)}
                    className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl flex items-center space-x-2 hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20 font-bold"
                >
                    <ScanLine className="w-5 h-5" />
                    <span>POS Terminal</span>
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {inventory.length === 0 ? (
                <div className="col-span-full bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-20 text-center">
                    <ShoppingBag className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-700">Store Empty</h3>
                    <p className="text-slate-500">Waiting for shipment from distributor.</p>
                </div>
            ) : (
                inventory.map(product => (
                    <div key={product.id} className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
                        <div className="h-32 bg-slate-50 flex items-center justify-center border-b border-slate-100 relative overflow-hidden">
                             <div className="absolute inset-0 bg-gradient-to-tr from-slate-100 to-white opacity-50"></div>
                             <ShoppingBag className="w-12 h-12 text-slate-300 group-hover:text-emerald-500 transition-colors relative z-10" />
                             <div className="absolute top-3 right-3 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-mono font-bold text-slate-600 border border-slate-200">
                                {product.sku}
                             </div>
                        </div>
                        
                        <div className="p-5 flex-1 flex flex-col">
                            <div className="mb-4">
                                <h3 className="font-bold text-slate-900 text-lg leading-tight">{product.name}</h3>
                                <p className="text-slate-400 text-xs mt-1 uppercase tracking-wide font-semibold">{product.category}</p>
                            </div>
                            
                            <div className="mt-auto pt-4 border-t border-slate-50">
                                <button 
                                    onClick={() => { setSelectedProduct(product); setTransactionState('IDLE'); }}
                                    className="w-full flex items-center justify-center space-x-2 bg-white border-2 border-slate-100 text-slate-700 px-4 py-2.5 rounded-xl hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all font-bold group/btn"
                                >
                                    <CreditCard className="h-4 w-4" />
                                    <span>Checkout</span>
                                </button>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>

        <Modal 
            isOpen={isScanModalOpen} 
            onClose={() => setIsScanModalOpen(false)} 
            title="Point of Sale Scanner"
        >
            <QRScanner onScan={handleScan} />
        </Modal>

        {/* POS Checkout Modal */}
        {selectedProduct && (
             <Modal
                isOpen={!!selectedProduct}
                onClose={closeCheckout}
                title={transactionState === 'COMPLETED' ? 'Transaction Receipt' : 'Checkout'}
            >
                {transactionState === 'COMPLETED' ? (
                     <div className="p-8 text-center animate-in zoom-in duration-300">
                         <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                             <CheckCircle className="w-10 h-10" />
                         </div>
                         <h2 className="text-2xl font-bold text-slate-900 mb-2">Payment Successful</h2>
                         <p className="text-slate-500 mb-8">Ownership has been transferred to the customer.</p>
                         
                         <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-200 mb-6 text-left">
                             <div className="flex justify-between text-sm mb-2">
                                 <span className="text-slate-500">Transaction ID</span>
                                 <span className="font-mono text-slate-900">#TX-{Date.now().toString().slice(-6)}</span>
                             </div>
                             <div className="flex justify-between text-sm">
                                 <span className="text-slate-500">Amount Paid</span>
                                 <span className="font-bold text-slate-900">$107.99</span>
                             </div>
                         </div>

                         <div className="grid grid-cols-2 gap-4">
                             <button onClick={closeCheckout} className="w-full py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors">
                                 Close
                             </button>
                             <button className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center space-x-2 hover:bg-slate-800 transition-colors">
                                 <Printer className="w-4 h-4" />
                                 <span>Print Receipt</span>
                             </button>
                         </div>
                     </div>
                ) : (
                    <div className="p-6">
                        <div className="flex items-center space-x-4 mb-6 pb-6 border-b border-slate-100">
                            <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center">
                                <Tag className="w-8 h-8 text-slate-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">{selectedProduct.name}</h3>
                                <p className="text-sm text-slate-500 font-mono">{selectedProduct.sku}</p>
                            </div>
                        </div>

                        <div className="space-y-3 mb-8">
                            <div className="flex justify-between text-sm text-slate-600">
                                <span>Subtotal</span>
                                <span className="font-medium">$99.99</span>
                            </div>
                            <div className="flex justify-between text-sm text-slate-600">
                                <span>Tax (8%)</span>
                                <span className="font-medium">$8.00</span>
                            </div>
                            <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
                                <span className="font-bold text-slate-900 text-lg">Total</span>
                                <span className="font-bold text-emerald-600 text-2xl">$107.99</span>
                            </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-xl flex items-start space-x-3 mb-6">
                            <Receipt className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-blue-800 leading-relaxed">
                                This transaction will be permanently recorded on the blockchain ledger as a <span className="font-bold">Consumer Sale</span>.
                            </p>
                        </div>

                        <button 
                            onClick={processSale}
                            disabled={transactionState === 'PROCESSING'}
                            className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                             {transactionState === 'PROCESSING' ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Processing Payment...</span>
                                </>
                            ) : (
                                <>
                                    <CreditCard className="w-5 h-5" />
                                    <span>Confirm Payment</span>
                                </>
                            )}
                        </button>
                    </div>
                )}
             </Modal>
        )}
    </div>
  );
};

export default RetailerView;
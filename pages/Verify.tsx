import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById, getProductHistory } from '../services/blockchain';
import { Product, BlockchainTransaction, ProductStatus } from '../types';
import { CheckCircle2, XCircle, ShieldCheck, Box, ScanLine, ArrowLeft, Clock, MapPin, BadgeCheck, X } from 'lucide-react';
import QRScanner from '../components/QRScanner';

const Verify: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [history, setHistory] = useState<BlockchainTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      setLoading(true);
      setError(null);
      setTimeout(() => {
        const found = getProductById(id);
        if (found) {
          setProduct(found);
          setHistory(getProductHistory(id));
        } else {
            setError("Product not found");
        }
        setLoading(false);
      }, 800);
    } else {
        setProduct(undefined);
    }
  }, [id]);

  const handleScan = (data: string) => {
    try {
        let productId = data;
        if (data.includes('/verify/')) {
            const parts = data.split('/verify/');
            if (parts.length > 1) {
                productId = parts[1];
            }
        }
        
        if (productId) {
            setShowScanner(false);
            navigate(`/verify/${productId}`);
        }
    } catch (e) {
        console.error("Invalid QR format");
    }
  };

  if (loading) {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                <p className="text-slate-500 font-medium tracking-wide">Querying Blockchain Ledger...</p>
            </div>
        </div>
    );
  }

  // --- LANDING (NO ID) ---
  if (!id) {
      return (
        <div className="min-h-screen bg-[#020617] relative overflow-hidden flex flex-col items-center justify-center p-6">
             {/* Abstract Premium Background */}
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
             <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-900/30 to-emerald-900/30"></div>
             <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-600 rounded-full blur-[150px] opacity-20 animate-pulse"></div>

             <div className="relative z-10 w-full max-w-md mx-auto">
                <div className="text-center mb-10">
                    <div className="mx-auto bg-gradient-to-br from-indigo-500 to-indigo-600 w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-2xl shadow-indigo-500/40">
                        <ShieldCheck className="h-10 w-10 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">ChainGuard Verify</h1>
                    <p className="text-slate-400 text-lg">Instant blockchain-backed product authentication.</p>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-2 shadow-2xl overflow-hidden">
                     {showScanner ? (
                         <div className="relative rounded-2xl overflow-hidden aspect-square">
                             <QRScanner onScan={handleScan} />
                             <button 
                                onClick={() => setShowScanner(false)}
                                className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 backdrop-blur-sm transition-colors"
                             >
                                 <X className="w-5 h-5" />
                             </button>
                         </div>
                     ) : (
                        <div className="p-8 flex flex-col items-center justify-center h-80">
                            <button 
                                onClick={() => setShowScanner(true)}
                                className="group relative w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-white/20 rounded-2xl hover:border-indigo-400 hover:bg-white/5 transition-all duration-300"
                            >
                                <div className="p-5 bg-indigo-600 rounded-full shadow-lg shadow-indigo-600/30 mb-4 group-hover:scale-110 transition-transform">
                                    <ScanLine className="w-8 h-8 text-white" />
                                </div>
                                <span className="font-bold text-white text-lg">Tap to Scan Product</span>
                                <span className="text-sm text-slate-500 mt-1">Camera permission required</span>
                            </button>
                        </div>
                     )}
                </div>
                
                <div className="mt-8 text-center">
                    <button onClick={() => navigate('/login')} className="text-slate-500 text-sm hover:text-white transition-colors">
                        Authorized Personnel Login
                    </button>
                </div>
             </div>
        </div>
      )
  }

  // --- NOT FOUND ---
  if (error || !product) {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="bg-white max-w-md w-full p-10 rounded-3xl shadow-xl text-center border border-red-100">
                <div className="bg-red-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                    <XCircle className="h-12 w-12 text-red-500" />
                </div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Verification Failed</h1>
                <p className="text-slate-500 mb-8 leading-relaxed">We could not find a blockchain record for this item. Proceed with caution as this product may be counterfeit.</p>
                <button 
                    onClick={() => navigate('/verify')}
                    className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
                >
                    Scan Another Item
                </button>
            </div>
        </div>
    );
  }

  const isSold = product.currentStatus === ProductStatus.SOLD;
  const isBlocked = product.currentStatus === ProductStatus.BLOCKED;

  // --- SUCCESS VIEW ---
  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate('/verify')} className="flex items-center text-slate-500 hover:text-indigo-600 font-medium mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Scanner
        </button>

        <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden relative">
                {/* Status Strip */}
                <div className={`h-2 w-full ${isBlocked ? 'bg-red-500' : 'bg-emerald-500'}`}></div>
                
                <div className="p-8 md:p-10 relative z-10">
                    <div className="flex flex-col md:flex-row items-center md:items-start md:justify-between gap-6">
                        <div className="text-center md:text-left">
                            <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold tracking-wide mb-4
                                ${isBlocked ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {isBlocked ? <XCircle className="w-4 h-4 mr-2" /> : <BadgeCheck className="w-4 h-4 mr-2" />}
                                {isBlocked ? 'FLAGGED AS SUSPICIOUS' : 'VERIFIED AUTHENTIC'}
                            </div>
                            <h1 className="text-4xl font-bold text-slate-900 mb-2">{product.name}</h1>
                            <p className="text-lg text-slate-500">Manufactured by <span className="text-slate-900 font-semibold">ChainGuard Certified Partner</span></p>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center min-w-[140px]">
                            <span className="block text-xs uppercase text-slate-400 font-bold tracking-wider mb-1">SKU</span>
                            <span className="font-mono font-bold text-slate-700 text-lg">{product.sku}</span>
                        </div>
                    </div>
                </div>

                {/* Decorative BG */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-slate-50 to-transparent rounded-bl-full -z-0 opacity-50"></div>
            </div>

            {/* Timeline */}
            <div className="bg-white rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-100 p-8 md:p-10">
                <h2 className="text-xl font-bold text-slate-900 mb-8 flex items-center">
                    <Box className="w-5 h-5 mr-3 text-indigo-600" />
                    Provenance Record
                </h2>
                
                <div className="relative space-y-0">
                    {/* Line */}
                    <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-slate-100"></div>

                    {history.map((tx, index) => {
                        const isLast = index === history.length - 1;
                        return (
                        <div key={tx.id} className="relative pl-12 pb-12 last:pb-0 group">
                            {/* Node */}
                            <div className={`absolute left-0 top-1 w-8 h-8 rounded-full border-4 border-white shadow-sm flex items-center justify-center z-10
                                ${isLast ? 'bg-indigo-600 ring-4 ring-indigo-50' : 'bg-slate-200'}`}>
                                {isLast && <div className="w-2.5 h-2.5 bg-white rounded-full"></div>}
                            </div>
                            
                            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 hover:border-indigo-200 hover:bg-white hover:shadow-md transition-all duration-300">
                                <div className="flex flex-col sm:flex-row sm:justify-between mb-2">
                                    <h3 className="text-base font-bold text-slate-900 capitalize">
                                        {tx.action.replace(/_/g, ' ').toLowerCase()}
                                    </h3>
                                    <div className="flex items-center text-xs font-medium text-slate-400 mt-1 sm:mt-0 bg-white px-2 py-1 rounded-md border border-slate-100 shadow-sm">
                                        <Clock className="w-3 h-3 mr-1" />
                                        {new Date(tx.timestamp).toLocaleString()}
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                                    <div className="flex items-start">
                                        <div className="w-1 h-full bg-indigo-500 rounded-full mr-3 opacity-20"></div>
                                        <div>
                                            <span className="text-xs text-slate-400 uppercase font-bold">Actor</span>
                                            <p className="text-sm font-medium text-indigo-700">{tx.fromRole.replace(/_/g, ' ')}</p>
                                        </div>
                                    </div>
                                    {tx.metadata && Object.keys(tx.metadata).length > 0 && (
                                        <div className="text-sm text-slate-600 bg-white p-3 rounded-lg border border-slate-100 shadow-sm font-mono text-xs">
                                            {JSON.stringify(tx.metadata, null, 1).replace(/{|}|"/g, '')}
                                        </div>
                                    )}
                                </div>
                                <div className="mt-3 pt-3 border-t border-slate-200/50">
                                    <p className="text-[10px] text-slate-400 font-mono break-all">
                                        TX: {tx.hash}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )})}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Verify;
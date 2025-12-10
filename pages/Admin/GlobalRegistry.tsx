import React, { useEffect, useState } from 'react';
import { getAllProducts, getProductHistory } from '../../services/blockchain';
import { Product, ProductStatus, BlockchainTransaction } from '../../types';
import { 
  Box, 
  Search, 
  Filter, 
  Database, 
  Activity, 
  ShieldAlert, 
  FileClock,
  ChevronRight,
  Hash
} from 'lucide-react';
import { Link } from 'react-router-dom';

const GlobalRegistry: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<BlockchainTransaction[]>([]);
  const [stats, setStats] = useState({ total: 0, flagged: 0, value: 0 });

  // Simulate fetching a "Live Feed" by gathering all histories
  useEffect(() => {
    const all = getAllProducts();
    setProducts(all);
    
    // Aggregate status stats
    const flagged = all.filter(p => p.currentStatus === ProductStatus.BLOCKED || p.currentStatus === ProductStatus.QUALITY_REJECTED).length;
    setStats({
        total: all.length,
        flagged,
        value: all.length * 1250 // Simulated value
    });

    // Flatten all transactions for the feed
    let allTxs: BlockchainTransaction[] = [];
    all.forEach(p => {
        const history = getProductHistory(p.id);
        allTxs = [...allTxs, ...history];
    });
    // Sort by timestamp descending
    allTxs.sort((a, b) => b.timestamp - a.timestamp);
    setRecentTransactions(allTxs.slice(0, 10));

  }, []);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between relative overflow-hidden p-8 bg-slate-900 rounded-3xl text-white shadow-2xl shadow-slate-900/20">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-indigo-600/30 to-transparent rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/2 pointer-events-none"></div>
        
        <div className="relative z-10">
           <div className="flex items-center space-x-3 mb-2">
                <div className="p-2 bg-indigo-500/20 rounded-lg backdrop-blur-sm border border-indigo-500/30">
                    <Database className="w-5 h-5 text-indigo-300" />
                </div>
                <span className="text-indigo-200 font-semibold tracking-wide text-sm uppercase">Admin Control Center</span>
           </div>
           <h1 className="text-4xl font-bold tracking-tight text-white">Global Registry</h1>
           <p className="text-slate-400 mt-2 max-w-xl">Master ledger view of all assets, nodes, and transaction blocks across the decentralized network.</p>
        </div>
        
        <div className="relative z-10 flex space-x-6 mt-8 md:mt-0 bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
            <div>
                <span className="block text-xs text-slate-400 uppercase font-bold tracking-wider">Network Volume</span>
                <span className="text-2xl font-bold font-mono text-white">{stats.total.toLocaleString()}</span>
            </div>
            <div className="w-px bg-white/10"></div>
            <div>
                <span className="block text-xs text-slate-400 uppercase font-bold tracking-wider">Flagged Assets</span>
                <span className={`text-2xl font-bold font-mono ${stats.flagged > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {stats.flagged}
                </span>
            </div>
            <div className="w-px bg-white/10"></div>
            <div>
                <span className="block text-xs text-slate-400 uppercase font-bold tracking-wider">Est. Value</span>
                <span className="text-2xl font-bold font-mono text-white">${(stats.value / 1000).toFixed(1)}k</span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Main Registry Table */}
        <div className="xl:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900 flex items-center">
                    <Box className="w-5 h-5 mr-2 text-indigo-600" />
                    Product Inventory
                </h2>
                <div className="flex space-x-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search Ledger ID..." 
                            className="pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 w-64 bg-white"
                        />
                    </div>
                    <button className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-white bg-slate-50 transition-colors">
                        <Filter className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-xs uppercase font-bold text-slate-400 tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Asset ID / Name</th>
                                <th className="px-6 py-4">Current Holder</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Last Update</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {products.length === 0 ? (
                                <tr><td colSpan={4} className="p-8 text-center text-slate-400">Ledger Empty</td></tr>
                            ) : (
                                products.map(product => (
                                    <tr key={product.id} className="hover:bg-indigo-50/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-900">{product.name}</span>
                                                <span className="font-mono text-xs text-slate-400 flex items-center mt-1">
                                                    <Hash className="w-3 h-3 mr-1" />
                                                    {product.id.substring(0, 12)}...
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                                {product.currentOwnerRole}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <span className={`w-2 h-2 rounded-full mr-2 
                                                    ${product.currentStatus === ProductStatus.SOLD ? 'bg-emerald-500' :
                                                      product.currentStatus === ProductStatus.BLOCKED ? 'bg-red-500' :
                                                      'bg-indigo-500'}`}></span>
                                                <span className="text-slate-700 font-medium">{product.currentStatus.replace(/_/g, ' ')}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link to={`/verify/${product.id}`} className="text-indigo-600 hover:text-indigo-800 font-semibold text-xs inline-flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                Inspect <ChevronRight className="w-3 h-3 ml-1" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        {/* Live Feed Sidebar */}
        <div className="xl:col-span-1 space-y-4">
             <h2 className="text-xl font-bold text-slate-900 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-emerald-600" />
                Live Transactions
            </h2>
            
            <div className="bg-slate-900 rounded-2xl p-6 shadow-xl text-white relative overflow-hidden min-h-[500px]">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-emerald-500 to-indigo-500 animate-[shimmer_2s_infinite]"></div>
                
                <div className="space-y-6 relative z-10">
                    {recentTransactions.length === 0 ? (
                        <p className="text-slate-500 text-sm text-center mt-10">Waiting for network activity...</p>
                    ) : (
                        recentTransactions.map((tx, idx) => (
                            <div key={tx.id} className="relative pl-6 border-l border-slate-700 pb-2 last:pb-0 group">
                                <div className={`absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full ring-4 ring-slate-900 ${idx === 0 ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`}></div>
                                
                                <div className="flex flex-col">
                                    <span className="text-xs font-mono text-emerald-400 mb-0.5">{tx.hash.substring(0, 16)}...</span>
                                    <span className="font-bold text-sm text-slate-200">{tx.action.replace(/_/g, ' ')}</span>
                                    <div className="flex justify-between items-center mt-2 text-xs text-slate-400">
                                        <span>{tx.fromRole} &rarr; {tx.toRole === 'END_USER' ? 'Consumer' : tx.toRole}</span>
                                        <span className="opacity-50">{new Date(tx.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                    
                                    {/* Detailed Metadata Reveal */}
                                    {tx.metadata && (
                                        <div className="mt-2 p-2 bg-black/30 rounded border border-white/5 text-[10px] font-mono text-slate-500 hidden group-hover:block transition-all">
                                            {JSON.stringify(tx.metadata).substring(0, 50)}...
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>

      </div>
      <style>{`
        @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default GlobalRegistry;
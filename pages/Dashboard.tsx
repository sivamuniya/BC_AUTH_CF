import React, { useEffect, useState } from 'react';
import { useAuth } from '../services/authContext';
import { UserRole, Product, ProductStatus } from '../types';
import { getAllProducts } from '../services/blockchain';
import { 
  Package, 
  AlertTriangle, 
  CheckCircle2, 
  Truck, 
  Clipboard,
  TrendingUp,
  ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const StatCard: React.FC<{ label: string; value: string | number; icon: React.ElementType; colorClass: string }> = ({ label, value, icon: Icon, colorClass }) => (
  <div className="bg-white p-6 rounded-2xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] border border-slate-100 hover:border-slate-200 transition-all duration-300 group">
    <div className="flex items-start justify-between mb-4">
      <div className={`p-3 rounded-xl ${colorClass} bg-opacity-10 group-hover:scale-110 transition-transform duration-300`}>
        <Icon className={`h-6 w-6 ${colorClass.replace('bg-', 'text-')}`} />
      </div>
      <span className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
        <TrendingUp className="w-3 h-3 mr-1" /> +2.4%
      </span>
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
      <h3 className="text-3xl font-bold text-slate-900 tracking-tight">{value}</h3>
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    setProducts(getAllProducts());
  }, []);

  if (!user) return null;

  const myProducts = products.filter(p => {
    if (user.role === UserRole.ADMIN) return true;
    return p.currentOwnerRole === user.role;
  });

  const pendingQC = products.filter(p => p.currentStatus === ProductStatus.CREATED).length;
  const inTransit = products.filter(p => p.currentStatus === ProductStatus.IN_DISTRIBUTION).length;
  const sold = products.filter(p => p.currentStatus === ProductStatus.SOLD).length;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between">
        <div>
           <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
           <p className="text-slate-500 mt-2">Overview of your supply chain performance.</p>
        </div>
        <div className="mt-4 md:mt-0">
            <span className="inline-flex items-center px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium shadow-lg shadow-slate-200">
                {user.role.replace(/_/g, ' ')}
            </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
            label="Total Products" 
            value={products.length} 
            icon={Package} 
            colorClass="bg-blue-500" 
        />
        {user.role === UserRole.MANUFACTURER && (
            <StatCard 
                label="Pending Quality Check" 
                value={pendingQC} 
                icon={AlertTriangle} 
                colorClass="bg-amber-500" 
            />
        )}
        {(user.role === UserRole.QUALITY_INSPECTOR) && (
             <StatCard 
                label="Pending Inspection" 
                value={pendingQC} 
                icon={Clipboard} 
                colorClass="bg-amber-500" 
            />
        )}
        <StatCard 
            label="In Distribution" 
            value={inTransit} 
            icon={Truck} 
            colorClass="bg-indigo-500" 
        />
        <StatCard 
            label="Units Sold" 
            value={sold} 
            icon={CheckCircle2} 
            colorClass="bg-emerald-500" 
        />
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-900">
            {user.role === UserRole.ADMIN ? 'Global Inventory' : 'Recent Inventory Movement'}
          </h2>
          <button className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center">
            View All <ArrowUpRight className="w-4 h-4 ml-1" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/50 text-xs uppercase font-bold text-slate-400 tracking-wider">
              <tr>
                <th className="px-8 py-5">Product Details</th>
                <th className="px-8 py-5">SKU / Batch</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5">Date</th>
                <th className="px-8 py-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {myProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                            <Package className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="text-slate-500 font-medium">No inventory found.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                myProducts.slice(0, 5).map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-8 py-5">
                        <div className="flex flex-col">
                            <span className="font-bold text-slate-900 text-base">{product.name}</span>
                            <span className="text-xs text-slate-400">{product.category}</span>
                        </div>
                    </td>
                    <td className="px-8 py-5">
                        <div className="flex flex-col">
                            <span className="font-mono text-slate-600">{product.sku}</span>
                            <span className="text-xs text-slate-400">{product.batchNumber}</span>
                        </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wide
                        ${product.currentStatus === ProductStatus.SOLD ? 'bg-emerald-100 text-emerald-700' :
                          product.currentStatus === ProductStatus.QUALITY_REJECTED ? 'bg-red-100 text-red-700' :
                          product.currentStatus === ProductStatus.CREATED ? 'bg-amber-100 text-amber-700' :
                          'bg-indigo-100 text-indigo-700'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-2 
                             ${product.currentStatus === ProductStatus.SOLD ? 'bg-emerald-500' :
                              product.currentStatus === ProductStatus.QUALITY_REJECTED ? 'bg-red-500' :
                              product.currentStatus === ProductStatus.CREATED ? 'bg-amber-500' :
                              'bg-indigo-500'}`}></span>
                        {product.currentStatus.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-8 py-5 font-medium text-slate-500">
                        {new Date(product.manufactureDate).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-5 text-right">
                        <Link to={`/verify/${product.id}`} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                            Track &rarr;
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
  );
};

export default Dashboard;
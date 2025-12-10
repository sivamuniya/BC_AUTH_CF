import React, { useState } from 'react';
import { UserRole } from '../types';
import { useAuth } from '../services/authContext';
import { 
  Box, 
  LogOut, 
  ShieldCheck, 
  Truck, 
  Factory, 
  ClipboardCheck, 
  ShoppingBag,
  LayoutDashboard,
  Newspaper,
  Menu,
  ChevronRight,
  Search
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
      e.preventDefault();
      if (searchQuery.trim()) {
          navigate(`/verify/${searchQuery.trim()}`);
          setSearchQuery('');
      }
  };

  const getNavItems = () => {
    if (!user) return [];

    const common = [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Industry Insights', path: '/blog', icon: Newspaper }, // Added Blog to nav
    ];

    switch (user.role) {
      case UserRole.MANUFACTURER:
        return [
          ...common,
          { label: 'Create Product', path: '/create-product', icon: Factory },
        ];
      case UserRole.QUALITY_INSPECTOR:
        return [
            ...common,
            { label: 'Quality Checks', path: '/quality-check', icon: ClipboardCheck }
        ];
      case UserRole.DISTRIBUTOR:
        return [
            ...common,
            { label: 'Distribution', path: '/distributor-inventory', icon: Truck }
        ];
      case UserRole.RETAILER:
        return [
            ...common,
            { label: 'Retail Floor', path: '/retailer-inventory', icon: ShoppingBag }
        ];
      case UserRole.ADMIN:
        return [
          ...common,
          { label: 'Global Registry', path: '/admin-products', icon: Box },
        ];
      default:
        return common;
    }
  };

  const navItems = getNavItems();

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-72 bg-[#0F172A] text-white flex-col shadow-xl z-20">
        <div className="p-8 flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">ChainGuard</h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Enterprise</p>
          </div>
        </div>
        
        <div className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
            <div className="px-4 mb-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {user?.role.replace('_', ' ')} Portal
                </p>
            </div>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`group flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3">
                    <item.icon className={`h-5 w-5 ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-white'}`} />
                    <span className="font-medium text-sm">{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-4 h-4" />}
              </Link>
            );
          })}
        </div>

        <div className="p-4 m-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-sm font-bold">
                    {user?.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col">
                <span className="text-sm font-semibold text-white">{user?.name.split(' ')[0]}</span>
                <span className="text-[10px] text-slate-400">{user?.role}</span>
                </div>
            </div>
            <button 
              onClick={handleLogout}
              className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-[#F8FAFC] relative flex flex-col">
        {/* Header with Search */}
        <header className="bg-white sticky top-0 z-10 p-4 shadow-sm border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center md:hidden">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-2">
                    <ShieldCheck className="h-5 w-5 text-white" />
                </div>
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-600">
                    <Menu className="w-6 h-6" />
                </button>
            </div>

            <div className="hidden md:flex flex-1 max-w-xl mx-auto">
                 <form onSubmit={handleSearch} className="relative w-full group">
                     <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                     <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Global Search (Enter Product ID)..." 
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none text-sm"
                     />
                 </form>
            </div>
        </header>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
            <div className="absolute inset-0 z-50 bg-slate-900 md:hidden p-6 flex flex-col">
                <div className="flex justify-end mb-8">
                     <button onClick={() => setMobileMenuOpen(false)} className="text-white">
                         <LogOut className="w-6 h-6 rotate-180" /> {/* Close icon visual placeholder */}
                     </button>
                </div>
                 {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center space-x-4 py-4 text-slate-300 border-b border-slate-800"
                    >
                        <item.icon className="h-6 w-6" />
                        <span className="text-lg">{item.label}</span>
                    </Link>
                 ))}
                 <button onClick={handleLogout} className="mt-auto py-4 text-red-400 flex items-center space-x-2">
                     <LogOut className="h-5 w-5" />
                     <span>Logout</span>
                 </button>
            </div>
        )}

        <div className="p-6 md:p-10 max-w-[1600px] mx-auto w-full flex-1">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
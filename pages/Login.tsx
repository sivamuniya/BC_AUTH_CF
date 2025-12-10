import React, { useState } from 'react';
import { useAuth } from '../services/authContext';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../types';
import { ShieldCheck, ArrowRight, Lock, Mail, ChevronDown } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('demo@chainguard.com');
  const [password, setPassword] = useState('password');
  const [role, setRole] = useState<UserRole>(UserRole.MANUFACTURER);
  const [isHovering, setIsHovering] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password, role);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex bg-white font-sans text-slate-900">
      
      {/* Left Side - Visual & Branding */}
      <div className="hidden lg:flex w-1/2 bg-[#0B1120] relative overflow-hidden flex-col justify-between p-12 text-white">
        {/* Abstract Background Effects */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
            <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-600 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-600 rounded-full blur-[120px]"></div>
        </div>

        {/* Top Branding */}
        <div className="relative z-10 flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">ChainGuard</span>
        </div>

        {/* Center Message */}
        <div className="relative z-10 max-w-lg">
            <h1 className="text-5xl font-bold leading-tight mb-6">
                The standard for <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">digital trust</span>.
            </h1>
            <p className="text-lg text-slate-400 leading-relaxed mb-8">
                Verify authenticity, track provenance, and secure your supply chain with our enterprise-grade blockchain ledger.
            </p>
            
            <div className="flex items-center space-x-4">
                <div className="flex -space-x-3">
                    <img className="w-10 h-10 rounded-full border-2 border-[#0B1120]" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&h=64" alt="" />
                    <img className="w-10 h-10 rounded-full border-2 border-[#0B1120]" src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=64&h=64" alt="" />
                    <img className="w-10 h-10 rounded-full border-2 border-[#0B1120]" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=64&h=64" alt="" />
                    <div className="w-10 h-10 rounded-full border-2 border-[#0B1120] bg-slate-800 flex items-center justify-center text-xs font-bold">+2k</div>
                </div>
                <div className="text-sm text-slate-400">
                    <span className="text-white font-semibold">2,000+</span> enterprises trust us.
                </div>
            </div>
        </div>

        {/* Bottom Footer */}
        <div className="relative z-10 flex justify-between items-center text-xs text-slate-500 uppercase tracking-widest font-semibold">
            <span>© 2024 ChainGuard Inc.</span>
            <div className="flex space-x-6">
                <a href="#" className="hover:text-white transition-colors">Privacy</a>
                <a href="#" className="hover:text-white transition-colors">Terms</a>
                <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 lg:p-24 bg-white">
        <div className="w-full max-w-md space-y-8">
            <div className="text-center lg:text-left">
                <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
                <p className="mt-2 text-slate-500">Please enter your details to access your portal.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 mt-8">
                <div className="space-y-4">
                    <div className="relative group">
                        <label className="text-sm font-semibold text-slate-700 mb-1 block">Email Address</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <input
                                type="email"
                                required
                                className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl leading-5 bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 sm:text-sm"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="relative group">
                        <label className="text-sm font-semibold text-slate-700 mb-1 block">Password</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </div>
                            <input
                                type="password"
                                required
                                className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl leading-5 bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 sm:text-sm"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="relative">
                        <label className="text-sm font-semibold text-slate-700 mb-1 block">Select Portal Role</label>
                        <div className="relative">
                             <select 
                                className="appearance-none block w-full pl-4 pr-10 py-3 border border-slate-200 rounded-xl leading-5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 sm:text-sm cursor-pointer"
                                value={role}
                                onChange={(e) => setRole(e.target.value as UserRole)}
                            >
                                <option value={UserRole.ADMIN}>Administrator</option>
                                <option value={UserRole.MANUFACTURER}>Manufacturer</option>
                                <option value={UserRole.QUALITY_INSPECTOR}>Quality Inspector</option>
                                <option value={UserRole.DISTRIBUTOR}>Distributor</option>
                                <option value={UserRole.RETAILER}>Retailer</option>
                            </select>
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-500">
                                <ChevronDown className="h-4 w-4" />
                            </div>
                        </div>
                        <p className="text-xs text-slate-400 mt-2 flex items-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mr-2"></span>
                            Simulate this user persona
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <input
                            id="remember-me"
                            name="remember-me"
                            type="checkbox"
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                        />
                        <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600">
                            Remember me
                        </label>
                    </div>

                    <div className="text-sm">
                        <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
                            Forgot password?
                        </a>
                    </div>
                </div>

                <button
                    type="submit"
                    onMouseEnter={() => setIsHovering(true)}
                    onMouseLeave={() => setIsHovering(false)}
                    className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-[#0F172A] hover:bg-[#1E293B] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all duration-300 shadow-lg shadow-slate-900/20"
                >
                    <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                        <ArrowRight className={`h-5 w-5 text-slate-400 group-hover:text-white transition-all duration-300 ${isHovering ? 'translate-x-1' : ''}`} />
                    </span>
                    Sign in to Portal
                </button>
            </form>

            <div className="mt-6 text-center">
                <p className="text-sm text-slate-500">
                    Don't have an account?{' '}
                    <a href="#" className="font-semibold text-indigo-600 hover:text-indigo-500">
                        Contact Sales
                    </a>
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
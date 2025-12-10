import React, { useEffect, useState } from 'react';
import { subscribe, ToastEvent } from '../services/toast';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastEvent[]>([]);

  useEffect(() => {
    const unsubscribe = subscribe((newToast) => {
      setToasts((prev) => [...prev, newToast]);
      
      // Auto dismiss
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
      }, 4000);
    });
    return unsubscribe;
  }, []);

  return (
    <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map((t) => (
        <div 
          key={t.id} 
          className={`pointer-events-auto flex items-center p-4 rounded-xl shadow-2xl backdrop-blur-md border animate-in slide-in-from-right duration-300 ease-out min-w-[320px] max-w-md ${
            t.type === 'success' ? 'bg-emerald-900/90 border-emerald-500/50 text-emerald-50' : 
            t.type === 'error' ? 'bg-red-900/90 border-red-500/50 text-red-50' : 
            'bg-slate-900/90 border-slate-700/50 text-slate-50'
          }`}
        >
          <div className={`p-2 rounded-full mr-3 ${
            t.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 
            t.type === 'error' ? 'bg-red-500/20 text-red-400' : 
            'bg-indigo-500/20 text-indigo-400'
          }`}>
            {t.type === 'success' && <CheckCircle className="w-5 h-5" />}
            {t.type === 'error' && <AlertCircle className="w-5 h-5" />}
            {t.type === 'info' && <Info className="w-5 h-5" />}
          </div>
          <div>
            <h4 className="font-bold text-sm">
                {t.type === 'success' ? 'Success' : t.type === 'error' ? 'Action Failed' : 'Information'}
            </h4>
            <p className="text-sm opacity-90">{t.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).slice(2);
    setItems((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const remove = (id: string) => setItems((prev) => prev.filter((item) => item.id !== id));

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg',
              item.type === 'success' && 'border-emerald-200 bg-emerald-50 text-emerald-800',
              item.type === 'error' && 'border-red-200 bg-red-50 text-red-800',
              item.type === 'info' && 'border-blue-200 bg-blue-50 text-blue-800'
            )}
          >
            {item.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
            {item.type === 'error' && <AlertCircle className="h-4 w-4 shrink-0" />}
            {item.type === 'info' && <Info className="h-4 w-4 shrink-0" />}
            <span>{item.message}</span>
            <button onClick={() => remove(item.id)} className="ml-2 opacity-60 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

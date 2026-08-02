import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Zap, Info } from 'lucide-react';

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error';
}

interface ToastNotificationProps {
  toasts: ToastMessage[];
  removeToast: (id: string) => void;
}

export function ToastNotification({ toasts, removeToast }: ToastNotificationProps) {
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 font-mono">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`w-72 p-3 rounded-lg border shadow-xl backdrop-blur-md flex items-start gap-3 ${
              toast.type === 'warning'
                ? 'bg-amber-950/80 border-amber-500/50 text-amber-100 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                : toast.type === 'error'
                ? 'bg-red-950/80 border-red-500/50 text-red-100 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                : 'bg-[#0a0518]/90 border-purple-500/40 text-purple-100 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
            }`}
          >
            <div className="pt-0.5">
              {toast.type === 'warning' ? (
                <Zap className="w-4 h-4 text-amber-400" />
              ) : toast.type === 'error' ? (
                <Activity className="w-4 h-4 text-red-400" />
              ) : (
                <Info className="w-4 h-4 text-purple-400" />
              )}
            </div>
            <div className="flex-1 flex flex-col">
              <span className={`text-[10px] font-bold ${
                toast.type === 'warning' ? 'text-amber-400' : toast.type === 'error' ? 'text-red-400' : 'text-purple-300'
              }`}>{toast.title}</span>
              <span className="text-[11px] font-medium leading-tight mt-0.5 opacity-90">{toast.message}</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

import React from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StatusAlertProps {
  message: string | null;
  type: "success" | "error" | null;
  onClose: () => void;
}

export function StatusAlert({ message, type, onClose }: StatusAlertProps) {
  if (!message || !type) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`p-4 rounded-xl mb-6 flex items-start space-x-3 border-l-4 shadow-sm ${
          type === "success" 
            ? "bg-emerald-50 border-emerald-500 text-emerald-800" 
            : "bg-rose-50 border-rose-500 text-rose-800"
        }`}
      >
        {type === "success" ? (
          <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0 text-emerald-500" />
        ) : (
          <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0 text-rose-500" />
        )}
        <div className="flex-1 text-sm font-medium">{message}</div>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-black/5 rounded-full transition-colors self-start ml-auto"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}

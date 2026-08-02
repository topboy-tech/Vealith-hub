"use client";

import { motion, AnimatePresence } from "framer-motion";

type ToastProps = {
  show: boolean;
  message: string;
  type?: "success" | "error" | "info";
};

export default function Toast({
  show,
  message,
  type = "success",
}: ToastProps) {
  const colors = {
    success: "bg-emerald-600",
    error: "bg-red-600",
    info: "bg-blue-600",
  };

  const icons = {
    success: "✅",
    error: "❌",
    info: "ℹ️",
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -40 }}
          transition={{ duration: 0.25 }}
          className={`fixed top-6 right-6 z-[9999] px-6 py-4 rounded-2xl shadow-2xl text-white ${colors[type]}`}
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">{icons[type]}</span>
            <span className="font-medium">
              {message}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
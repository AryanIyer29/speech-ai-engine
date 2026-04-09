import { AnimatePresence, motion } from "framer-motion";
import { useToast } from "@/hooks/useToast";
import { AlertCircle } from "lucide-react";

export function ToastContainer() {
  const { toastMessage } = useToast();

  return (
    <div className="fixed top-0 left-0 right-0 z-[100000] flex justify-center p-4 pointer-events-none">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key={toastMessage.id}
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="pointer-events-auto flex items-center gap-3 bg-[#080B14]/90 border border-red-500/50 text-red-100 px-5 py-3 rounded-2xl shadow-[0_4px_30px_rgba(239,68,68,0.2)] backdrop-blur-md"
          >
            <AlertCircle size={20} className="text-red-400" />
            <span className="text-sm font-medium">{toastMessage.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

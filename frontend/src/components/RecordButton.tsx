import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square } from "lucide-react";
import { cn } from "./GlassCard";

interface RecordButtonProps {
  isRecording: boolean;
  onClick: () => void;
  className?: string;
}

export const RecordButton: React.FC<RecordButtonProps> = ({ isRecording, onClick, className }) => {
  return (
    <div className={cn("relative flex items-center justify-center w-32 h-32", className)}>
      <AnimatePresence>
        {isRecording && (
          <>
            <motion.div
              className="absolute inset-0 rounded-full bg-accent-cyan/20 border border-accent-cyan/30 pointer-events-none"
              animate={{ scale: [1, 2], opacity: [0.8, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeOut" }}
            />
            <motion.div
              className="absolute inset-0 rounded-full bg-accent-cyan/20 border border-accent-cyan/30 pointer-events-none"
              animate={{ scale: [1, 2], opacity: [0.8, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, delay: 0.5, ease: "easeOut" }}
            />
            <motion.div
              className="absolute inset-0 rounded-full bg-accent-cyan/20 border border-accent-cyan/30 pointer-events-none"
              animate={{ scale: [1, 2], opacity: [0.8, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, delay: 1, ease: "easeOut" }}
            />
          </>
        )}
      </AnimatePresence>

      <motion.button
        className={cn(
          "relative z-10 flex items-center justify-center w-20 h-20 rounded-full outline-none transition-colors",
          isRecording 
            ? "bg-red-500/20 text-red-400 border border-red-500/50 shadow-neumorphic-pressed" 
            : "bg-neural-900 text-accent-cyan border border-white/5 shadow-neumorphic hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]"
        )}
        onClick={onClick}
        whileHover={!isRecording ? { scale: 1.05 } : undefined}
        whileTap={{ scale: 0.95, boxShadow: "inset 6px 6px 14px rgba(0,0,0,0.6), inset -4px -4px 10px rgba(255,255,255,0.03)" }}
      >
        {isRecording ? <Square fill="currentColor" size={24} /> : <Mic size={28} />}
      </motion.button>
    </div>
  );
};

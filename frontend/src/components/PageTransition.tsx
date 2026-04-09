import { type ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

export const PageTransition = ({ children, className, ...props }: { children: ReactNode, className?: string } & HTMLMotionProps<"div">) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

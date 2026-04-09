import { type ReactNode } from "react";

export const AuroraBackground = ({ children }: { children: ReactNode }) => {
  return (
    <div className="relative min-h-dvh bg-[#080B14] overflow-x-hidden">
      <div className="noise-overlay"></div>
      
      {/* Background Aurora Mesh (pure GPU transforms & pre-rendered radial gradients) */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" style={{ contain: 'layout' }}>
         <div className="aurora-blob w-[70vw] h-[70vh] left-[-15%] top-[-20%] [background:radial-gradient(circle,rgba(79,70,229,0.25)_0%,transparent_60%)] animate-[aurora-1_18s_ease-in-out_infinite_alternate]" />
         <div className="aurora-blob w-[60vw] h-[60vh] right-[-10%] top-[10%] [background:radial-gradient(circle,rgba(6,182,212,0.2)_0%,transparent_60%)] animate-[aurora-2_24s_ease-in-out_infinite_alternate]" />
         <div className="aurora-blob w-[80vw] h-[80vh] left-[15%] bottom-[-25%] [background:radial-gradient(circle,rgba(124,58,237,0.2)_0%,transparent_60%)] animate-[aurora-3_30s_ease-in-out_infinite_alternate]" />
      </div>

      <div className="relative z-10 min-h-dvh flex flex-col glass-container-with-blur">{children}</div>
    </div>
  );
};

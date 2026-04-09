import React, { useEffect, useState } from "react";

export function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      const isClickable =
        target.tagName?.toLowerCase() === "a" ||
        target.tagName?.toLowerCase() === "button" ||
        target.closest("a") ||
        target.closest("button") ||
        target.getAttribute("role") === "button";

      setIsHovering(!!isClickable);
    };

    const handleMouseOut = () => {
      setIsHovering(false);
    };

    window.addEventListener("mouseover", handleMouseOver);
    window.addEventListener("mouseout", handleMouseOut);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("mouseout", handleMouseOut);
    };
  }, []);

  return (
    <>
      <div
        style={{
          position: "fixed",
          zIndex: 99999,
          pointerEvents: "none",
          width: "8px",
          height: "8px",
          borderRadius: "50%",
          background: "#06B6D4",
          transform: "translate(-50%, -50%)",
          left: `${position.x}px`,
          top: `${position.y}px`,
          opacity: isHovering ? 0 : 1,
          transition: "opacity 0.1s ease-out"
        }}
      />
      <div
        style={{
          position: "fixed",
          zIndex: 99998,
          pointerEvents: "none",
          width: isHovering ? "44px" : "28px",
          height: isHovering ? "44px" : "28px",
          borderRadius: "50%",
          border: "1.5px solid rgba(6,182,212,0.5)",
          transform: "translate(-50%, -50%)",
          transition: "all 80ms ease-out",
          background: isHovering ? "rgba(6,182,212,0.1)" : "transparent",
          opacity: isHovering ? 0.8 : 1,
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
      />
    </>
  );
}

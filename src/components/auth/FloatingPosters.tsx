"use client";

import { useEffect, useState } from "react";

interface PosterData {
  src: string;
  title: string;
}

interface FloatingPostersProps {
  posters: PosterData[];
}

const placements = [
  { top: "8%", left: "3%", rotation: -4, scale: 0.8, floatDelay: "0s" },
  { top: "58%", left: "1%", rotation: 3, scale: 0.6, floatDelay: "0.5s" },
  { top: "12%", right: "3%", rotation: 2, scale: 0.7, floatDelay: "1s" },
  { top: "52%", right: "1%", rotation: -3, scale: 0.85, floatDelay: "0.3s" },
  { top: "72%", left: "7%", rotation: 2, scale: 0.55, floatDelay: "0.8s" },
];

export function FloatingPosters({ posters }: FloatingPostersProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (posters.length === 0) return null;

  return (
    <>
      {posters.slice(0, 5).map((poster, i) => {
        const p = placements[i] ?? placements[0];

        const style: React.CSSProperties = {
          position: "fixed",
          zIndex: 0,
          pointerEvents: "none",
          opacity: mounted ? 0.15 : 0,
          transform: `rotate(${p.rotation}deg) scale(${p.scale})`,
          transition: `opacity 1s ease${p.floatDelay ? ` ${p.floatDelay}` : ""}`,
          animation: mounted ? `posterFloat 7s ease-in-out ${p.floatDelay} infinite` : "none",
          ["--float-rotation" as string]: `${p.rotation}deg`,
        };

        if (p.left) style.left = p.left;
        if (p.right) style.right = p.right;
        if (p.top) style.top = p.top;

        return (
          <div key={poster.src} style={style}>
            <img
              src={poster.src}
              alt={poster.title}
              style={{
                width: "auto",
                height: "auto",
                maxWidth: "160px",
                maxHeight: "240px",
                borderRadius: "8px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
              }}
            />
          </div>
        );
      })}
    </>
  );
}

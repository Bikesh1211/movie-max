"use client";

import { createContext, useContext, useState, useCallback, useRef } from "react";
import { XpGainToast } from "./XpGainToast";
import { LevelUpModal } from "./LevelUpModal";

interface XpPayload {
  awarded: boolean;
  xpEarned: number;
  newLevel: number;
  oldLevel: number;
  leveledUp: boolean;
  levelTitle: string;
}

interface XpContextValue {
  triggerXpGain: (payload: XpPayload) => void;
}

const XpContext = createContext<XpContextValue>({
  triggerXpGain: () => {},
});

export function useXp() {
  return useContext(XpContext);
}

interface ToastItem {
  id: number;
  xpEarned: number;
}

export function XpProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [levelUp, setLevelUp] = useState<XpPayload | null>(null);
  const idRef = useRef(0);

  const triggerXpGain = useCallback((payload: XpPayload) => {
    if (!payload.awarded || payload.xpEarned <= 0) return;

    const id = ++idRef.current;
    setToasts((prev) => [...prev, { id, xpEarned: payload.xpEarned }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2200);

    if (payload.leveledUp) {
      setTimeout(() => {
        setLevelUp(payload);
      }, 600);
    }
  }, []);

  return (
    <XpContext.Provider value={{ triggerXpGain }}>
      {children}
      <div
        style={{
          position: "fixed",
          bottom: 80,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          pointerEvents: "none",
        }}
      >
        {toasts.map((toast) => (
          <XpGainToast key={toast.id} xpEarned={toast.xpEarned} />
        ))}
      </div>
      <LevelUpModal
        opened={levelUp !== null}
        oldLevel={levelUp?.oldLevel ?? 0}
        newLevel={levelUp?.newLevel ?? 0}
        levelTitle={levelUp?.levelTitle ?? ""}
        onClose={() => setLevelUp(null)}
      />
    </XpContext.Provider>
  );
}

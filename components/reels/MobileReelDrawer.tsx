"use client";

import { useState, useRef, useCallback, forwardRef, useImperativeHandle, type ReactNode } from "react";
import { Box, Paper, Text } from "@mantine/core";
import { ChevronUp } from "lucide-react";

interface MobileReelDrawerProps {
  children: ReactNode;
}

export interface MobileReelDrawerHandle {
  open: () => void;
  close: () => void;
}

const HANDLE_HEIGHT = 36;
const SNAP_POSITIONS = [36, 40, 65]; // handle, mid, full in vh

export const MobileReelDrawer = forwardRef<MobileReelDrawerHandle, MobileReelDrawerProps>(function MobileReelDrawer({ children }, ref) {
  const [position, setPosition] = useState(0); // 0 = closed (handle only), 1 = open
  const touchStartY = useRef(0);
  const touchStartPos = useRef(0);

  useImperativeHandle(ref, () => ({
    open: () => setPosition(1),
    close: () => setPosition(0),
  }));

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartPos.current = position;
  }, [position]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    // handled by the container
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const diff = touchStartY.current - e.changedTouches[0].clientY;
      if (Math.abs(diff) > 30) {
        if (diff < 0) setPosition(0); // swiped down => close
        else setPosition(1); // swiped up => open
      }
    },
    [],
  );

  return (
    <Box
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Pull handle */}
      <Box
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          width: 80,
          height: 28,
          cursor: "pointer",
          zIndex: 2,
        }}
        onClick={() => setPosition(position === 0 ? 1 : 0)}
      >
        <Box
          style={{
            width: 32,
            height: 4,
            borderRadius: 2,
            background: "rgba(255,255,255,0.3)",
          }}
        />
      </Box>

      {/* Drawer content */}
      <Paper
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          width: "100%",
          maxHeight: position === 0 ? HANDLE_HEIGHT : "70vh",
          height: position === 0 ? HANDLE_HEIGHT : "70vh",
          overflow: "hidden",
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          background: "rgba(14,19,37,0.96)",
          backdropFilter: "blur(24px)",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          transition: "height 0.3s ease, max-height 0.3s ease",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Handle indicator */}
        <Box
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "8px 16px",
            flexShrink: 0,
          }}
        >
          <Text size="sm" fw={600}>
            Discover
          </Text>
          <Box
            style={{
              transform: `rotate(${position === 0 ? 0 : 180}deg)`,
              transition: "transform 0.3s ease",
            }}
          >
            <ChevronUp size={16} />
          </Box>
        </Box>

        {/* Scrollable content */}
        <Box
          style={{
            flex: 1,
            overflowY: position === 0 ? "hidden" : "auto",
            padding: "0 16px 16px",
          }}
        >
          {children}
        </Box>
      </Paper>
    </Box>
  );
});

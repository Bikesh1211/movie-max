"use client";

import { Box, Text } from "@mantine/core";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

interface XpGainToastProps {
  xpEarned: number;
}

export function XpGainToast({ xpEarned }: XpGainToastProps) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.8, transition: { duration: 0.3 } }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        <Box
          px="lg"
          py="sm"
          style={{
            borderRadius: 999,
            background: "linear-gradient(135deg, rgba(124,58,237,0.9), rgba(236,72,153,0.9))",
            boxShadow: "0 8px 32px rgba(124,58,237,0.4), 0 0 40px rgba(236,72,153,0.15)",
            border: "1px solid rgba(255,255,255,0.15)",
            backdropFilter: "blur(12px)",
            display: "flex",
            alignItems: "center",
            gap: 8,
            pointerEvents: "auto",
          }}
        >
          <Sparkles size={16} color="white" />
          <Text size="sm" fw={700} c="white">
            +{xpEarned} XP
          </Text>
        </Box>
      </motion.div>
    </AnimatePresence>
  );
}

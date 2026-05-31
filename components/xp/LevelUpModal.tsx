"use client";

import { Box, Button, Group, Modal, Text } from "@mantine/core";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, TrendingUp, Trophy } from "lucide-react";

interface LevelUpModalProps {
  opened: boolean;
  oldLevel: number;
  newLevel: number;
  levelTitle: string;
  onClose: () => void;
}

export function LevelUpModal({ opened, oldLevel, newLevel, levelTitle, onClose }: LevelUpModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      withCloseButton={false}
      centered
      overlayProps={{
        blur: 8,
        backgroundOpacity: 0.6,
      }}
      styles={{
        content: {
          background: "linear-gradient(135deg, #12121a 0%, #1a1a2e 100%)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 24,
          overflow: "hidden",
        },
        body: {
          padding: 0,
        },
      }}
      size="sm"
    >
      <AnimatePresence>
        {opened && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <Box ta="center" py="xl" px="lg">
              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 12, delay: 0.2 }}
              >
                <Box
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto",
                    boxShadow: "0 8px 32px rgba(124,58,237,0.4)",
                  }}
                >
                  <Trophy size={32} color="white" />
                </Box>
              </motion.div>

              <Text
                size="xs"
                fw={600}
                c="violet.4"
                tt="uppercase"
                style={{ letterSpacing: 2 }}
                mt="md"
              >
                Level Up
              </Text>

              <Group gap="xs" justify="center" mt="sm" align="center">
                <Text
                  size="48px"
                  fw={800}
                  c="gray.6"
                  style={{ fontFamily: "var(--font-display)", lineHeight: 1 }}
                >
                  {oldLevel}
                </Text>
                <motion.div
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.3 }}
                >
                  <TrendingUp size={32} color="#a855f7" />
                </motion.div>
                <Text
                  size="48px"
                  fw={800}
                  c="white"
                  style={{
                    fontFamily: "var(--font-display)",
                    lineHeight: 1,
                    background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {newLevel}
                </Text>
              </Group>

              <Text
                size="lg"
                fw={600}
                c="white"
                mt={4}
                style={{ fontFamily: "var(--font-display)" }}
              >
                {levelTitle}
              </Text>

              <Text size="sm" c="gray.5" mt="xs" maw={280} mx="auto">
                You&apos;ve reached a new level! Keep watching, reviewing, and sharing to earn more XP.
              </Text>

              <Button
                fullWidth
                mt="lg"
                radius="xl"
                variant="gradient"
                gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
                onClick={onClose}
                rightSection={<Sparkles size={16} />}
                style={{ boxShadow: "0 4px 24px rgba(124,58,237,0.35)" }}
              >
                Continue
              </Button>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}

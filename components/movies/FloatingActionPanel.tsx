"use client";

import { Box, ActionIcon, Tooltip } from "@mantine/core";
import { Heart, Bookmark, Star, MessageCircle, Share2 } from "lucide-react";
import { motion } from "framer-motion";

interface FloatingActionPanelProps {
  onFavorite?: () => void;
  onWatchlist?: () => void;
  onRate?: () => void;
  onDiscuss?: () => void;
  onShare?: () => void;
  isFavorited?: boolean;
  isInWatchlist?: boolean;
}

export function FloatingActionPanel({
  onFavorite,
  onWatchlist,
  onRate,
  onDiscuss,
  onShare,
  isFavorited,
  isInWatchlist,
}: FloatingActionPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      style={{
        position: "fixed",
        right: 24,
        top: "50%",
        transform: "translateY(-50%)",
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        padding: "8px 6px",
        borderRadius: 16,
        background: "rgba(20,20,25,0.7)",
        backdropFilter: "blur(16px)",
        border: "1px solid rgba(255,255,255,0.06)",
        boxShadow: "0 4px 30px rgba(0,0,0,0.3)",
      }}
    >
      <Tooltip label={isFavorited ? "Remove from Favorites" : "Add to Favorites"} position="left" withArrow>
        <ActionIcon
          variant="subtle"
          color={isFavorited ? "red" : "gray"}
          size="lg"
          radius="xl"
          onClick={onFavorite}
          style={{
            transition: "color 0.2s, transform 0.15s",
          }}
        >
          <Heart size={18} fill={isFavorited ? "currentColor" : "none"} />
        </ActionIcon>
      </Tooltip>

      <Tooltip label={isInWatchlist ? "In Watchlist" : "Add to Watchlist"} position="left" withArrow>
        <ActionIcon
          variant="subtle"
          color={isInWatchlist ? "violet" : "gray"}
          size="lg"
          radius="xl"
          onClick={onWatchlist}
        >
          <Bookmark size={18} fill={isInWatchlist ? "currentColor" : "none"} />
        </ActionIcon>
      </Tooltip>

      <Tooltip label="Rate" position="left" withArrow>
        <ActionIcon
          variant="subtle"
          color="gray"
          size="lg"
          radius="xl"
          onClick={onRate}
        >
          <Star size={18} />
        </ActionIcon>
      </Tooltip>

      <Tooltip label="Discuss" position="left" withArrow>
        <ActionIcon
          variant="subtle"
          color="gray"
          size="lg"
          radius="xl"
          onClick={onDiscuss}
        >
          <MessageCircle size={18} />
        </ActionIcon>
      </Tooltip>

      <div style={{ width: "100%", height: 1, background: "rgba(255,255,255,0.06)", margin: "4px 0" }} />

      <Tooltip label="Share" position="left" withArrow>
        <ActionIcon
          variant="subtle"
          color="gray"
          size="lg"
          radius="xl"
          onClick={onShare}
        >
          <Share2 size={18} />
        </ActionIcon>
      </Tooltip>
    </motion.div>
  );
}

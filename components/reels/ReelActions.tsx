"use client";

import { useState } from "react";
import { ActionIcon, Text, Box, Tooltip } from "@mantine/core";
import { Heart, MessageCircle, Share2, Bookmark, BookmarkCheck, Volume2, VolumeX, X } from "lucide-react";
import { useAuth } from "@clerk/nextjs";

interface ReelActionsProps {
  movieId: number;
  reelId: string;
  movieTitle: string;
  onComment: () => void;
  onSkip?: () => void;
  muted?: boolean;
  onToggleMute?: () => void;
  size?: "sm" | "md";
  direction?: "column" | "row";
  showLabels?: boolean;
}

export function ReelActions({
  movieId,
  reelId,
  movieTitle,
  onComment,
  onSkip,
  muted,
  onToggleMute,
  size = "md",
  direction = "column",
  showLabels = false,
}: ReelActionsProps) {
  const { isSignedIn } = useAuth();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 5000) + 500);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const iconSize = size === "sm" ? 20 : 24;
  const btnSize = size === "sm" ? "lg" : "xl";

  const handleLike = async () => {
    if (!isSignedIn || submitting) return;
    setSubmitting(true);
    try {
      if (liked) {
        const res = await fetch(
          `/api/social/like?targetType=reel&targetId=${reelId}`,
          { method: "DELETE" },
        );
        if (res.ok) {
          setLiked(false);
          setLikeCount((c) => c - 1);
        }
      } else {
        const res = await fetch("/api/social/like", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ targetType: "reel", targetId: reelId }),
        });
        if (res.ok || res.status === 409) {
          setLiked(true);
          setLikeCount((c) => c + 1);
        }
      }
    } catch {
      // silent
    } finally {
      setSubmitting(false);
    }
  };

  const handleSave = async () => {
    if (!isSignedIn || submitting) return;
    setSubmitting(true);
    try {
      if (saved) {
        await fetch(`/api/user-movies/${movieId}`, { method: "DELETE" });
        setSaved(false);
      } else {
        const res = await fetch("/api/user-movies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ movieId, status: "plan_to_watch" }),
        });
        if (res.ok) setSaved(true);
      }
    } catch {
      // silent
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/movies/${movieId}`;
    if (navigator.share) {
      navigator.share({ title: movieTitle, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).catch(() => {});
    }
  };

  const btnStyle = {
    width: 44,
    height: 44,
    background: "rgba(0,0,0,0.35)",
    backdropFilter: "blur(8px)",
    borderRadius: "50%",
  };

  const rowBtnStyle = {
    background: "rgba(255,255,255,0.06)",
    borderRadius: 20,
    height: 36,
    padding: "0 12px",
  };

  if (direction === "row") {
    return (
      <Box style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <ActionIcon variant="transparent" color="white" style={rowBtnStyle} onClick={handleLike}>
          <Heart size={16} fill={liked ? "#f43f5e" : "none"} color={liked ? "#f43f5e" : "white"} />
          <Text size="xs" ml={4}>{formatCount(likeCount)}</Text>
        </ActionIcon>
        <ActionIcon variant="transparent" color="white" style={rowBtnStyle} onClick={onComment}>
          <MessageCircle size={16} />
          <Text size="xs" ml={4}>Comment</Text>
        </ActionIcon>
        <ActionIcon variant="transparent" color="white" style={rowBtnStyle} onClick={handleShare}>
          <Share2 size={16} />
        </ActionIcon>
        <ActionIcon variant="transparent" color="white" style={rowBtnStyle} onClick={handleSave}>
          {saved ? <BookmarkCheck size={16} color="#7c3aed" /> : <Bookmark size={16} />}
        </ActionIcon>
      </Box>
    );
  }

  return (
    <Box
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
      }}
    >
      <ActionIcon variant="transparent" color="white" style={btnStyle} onClick={handleLike}>
        <Heart size={iconSize} fill={liked ? "#f43f5e" : "none"} color={liked ? "#f43f5e" : "white"} />
      </ActionIcon>
      <Text size="xs" c="white" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>
        {formatCount(likeCount)}
      </Text>

      <Box mt={6}>
        <ActionIcon variant="transparent" color="white" style={btnStyle} onClick={onComment}>
          <MessageCircle size={iconSize} />
        </ActionIcon>
        {showLabels && (
          <Text size="xs" c="white" ta="center" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>
            Comment
          </Text>
        )}
      </Box>

      <Box mt={6}>
        <Tooltip label="Share" position="left">
          <ActionIcon variant="transparent" color="white" style={btnStyle} onClick={handleShare}>
            <Share2 size={iconSize - 2} />
          </ActionIcon>
        </Tooltip>
        {showLabels && (
          <Text size="xs" c="white" ta="center" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>
            Share
          </Text>
        )}
      </Box>
      {onToggleMute && (
        <Box mt={6}>
          <Tooltip label={muted ? "Unmute" : "Mute"} position="left">
            <ActionIcon variant="transparent" color="white" style={btnStyle} onClick={onToggleMute}>
              {muted ? <VolumeX size={iconSize} /> : <Volume2 size={iconSize} />}
            </ActionIcon>
          </Tooltip>
        </Box>
      )}
      <Box mt={6}>
        <Tooltip label={saved ? "In watchlist" : "Save to watchlist"} position="left">
          <ActionIcon variant="transparent" color="white" style={btnStyle} onClick={handleSave}>
            {saved ? <BookmarkCheck size={iconSize} color="#7c3aed" /> : <Bookmark size={iconSize} />}
          </ActionIcon>
        </Tooltip>
        {showLabels && (
          <Text size="xs" c="white" ta="center" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>
            Save
          </Text>
        )}
      </Box>

      {onSkip && (
        <Box mt={6}>
          <Tooltip label="Skip this trailer" position="left">
            <ActionIcon variant="transparent" color="white" style={btnStyle} onClick={onSkip}>
              <X size={iconSize} />
            </ActionIcon>
          </Tooltip>
        </Box>
      )}

    </Box>
  );
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

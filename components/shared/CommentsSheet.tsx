"use client";

import { useEffect, useState } from "react";
import { useXp } from "@/components/xp/XpProvider";
import {
  Box,
  Stack,
  Text,
  Textarea,
  Button,
  Avatar,
  Group,
  ActionIcon,
  Paper,
  Loader,
} from "@mantine/core";
import { X, Send } from "lucide-react";

interface Comment {
  id: string;
  content: string;
  parentId: string | null;
  createdAt: string;
  user: {
    username: string;
    displayName: string;
    avatarUrl: string | null;
  };
}

interface CommentsSheetProps {
  opened: boolean;
  onClose: () => void;
  targetType: "review" | "post" | "reel";
  targetId: string;
}

export function CommentsSheet({
  opened,
  onClose,
  targetType,
  targetId,
}: CommentsSheetProps) {
  const { triggerXpGain } = useXp();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!opened || !targetId) return;
    const controller = new AbortController();
    fetch(`/api/comments?targetType=${targetType}&targetId=${targetId}&limit=50`, { signal: controller.signal })
      .then((r) => r.json())
      .then((json) => { setComments(json.data || []); setLoading(false); })
      .catch(() => setLoading(false));
    return () => controller.abort();
  }, [opened, targetType, targetId]);

  const handleSubmit = async () => {
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, content: text.trim() }),
      });
      if (res.ok) {
        const json = await res.json();
        setComments((prev) => [json.data, ...prev]);
        setText("");
        if (json.xp) triggerXpGain(json.xp);
      }
    } catch {
      // fail silently
    } finally {
      setSubmitting(false);
    }
  };

  if (!opened) return null;

  return (
    <Box
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        style={{ flex: 1, background: "rgba(0,0,0,0.5)" }}
        onClick={onClose}
      />

      <Paper
        style={{
          maxHeight: "70vh",
          display: "flex",
          flexDirection: "column",
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          overflow: "hidden",
        }}
      >
        <Box
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 16px",
            borderBottom: "1px solid var(--mantine-color-default-border)",
          }}
        >
          <Text fw={600}>Comments</Text>
          <ActionIcon variant="subtle" onClick={onClose}>
            <X size={18} />
          </ActionIcon>
        </Box>

        <Box style={{ flex: 1, overflowY: "auto", padding: "8px 16px" }}>
          {loading ? (
            <Box style={{ display: "flex", justifyContent: "center", padding: 24 }}>
              <Loader size="sm" />
            </Box>
          ) : comments.length === 0 ? (
            <Text size="sm" c="dimmed" ta="center" py={24}>
              No comments yet. Be the first!
            </Text>
          ) : (
            <Stack gap="md" py={8}>
              {comments.map((comment) => (
                <Group key={comment.id} gap="sm" align="flex-start" wrap="nowrap">
                  <Avatar
                    src={comment.user.avatarUrl}
                    alt={comment.user.username}
                    size="sm"
                    radius="xl"
                  />
                  <Box style={{ flex: 1 }}>
                    <Text size="sm" fw={600}>
                      {comment.user.displayName}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {comment.content}
                    </Text>
                  </Box>
                </Group>
              ))}
            </Stack>
          )}
        </Box>

        <Box
          style={{
            padding: "12px 16px",
            borderTop: "1px solid var(--mantine-color-default-border)",
            display: "flex",
            gap: 8,
          }}
        >
          <Textarea
            value={text}
            onChange={(e) => setText(e.currentTarget.value)}
            placeholder="Write a comment..."
            autosize
            minRows={1}
            maxRows={4}
            style={{ flex: 1 }}
          />
          <Button
            variant="gradient"
            gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
            onClick={handleSubmit}
            loading={submitting}
            disabled={!text.trim()}
            px="sm"
          >
            <Send size={16} />
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

"use client";

import { Box, Text, Group, Button, Badge, Avatar, Paper, ActionIcon } from "@mantine/core";
import { motion } from "framer-motion";
import { Users, Play, Share2, MessageCircle, Mic } from "lucide-react";
import { useState } from "react";
import { CreateWatchPartyModal } from "@/components/watch-party/CreateWatchPartyModal";

interface WatchPartyCreateProps {
  movieTvId: number;
  kind: "movie" | "tv";
  title: string;
  season?: number;
  episode?: number;
}

export function WatchPartyCreate({ movieTvId, kind, title, season, episode }: WatchPartyCreateProps) {
  const [expanded, setExpanded] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <Box mb="xl">
        <motion.div
          initial={false}
          animate={{ height: expanded ? "auto" : 60 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          style={{ overflow: "hidden" }}
        >
          <Paper
            p={expanded ? "lg" : "sm"}
            radius="lg"
            style={{
              background: expanded
                ? "linear-gradient(135deg, rgba(124,58,237,0.08), rgba(168,85,247,0.03))"
                : "var(--mantine-color-cineSphereDark-2)",
              border: expanded
                ? "1px solid rgba(124,58,237,0.15)"
                : "1px solid rgba(255,255,255,0.06)",
              cursor: expanded ? undefined : "pointer",
              transition: "all 0.3s",
            }}
            onClick={() => !expanded && setExpanded(true)}
          >
            {!expanded ? (
              <Group justify="space-between">
                <Group gap="sm">
                  <Box
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "rgba(124,58,237,0.15)",
                    }}
                  >
                    <Users size={16} color="var(--mantine-color-violet-5)" />
                  </Box>
                  <Box>
                    <Text size="sm" fw={600}>Watch Party</Text>
                    <Text size="xs" c="dimmed">Watch together with friends in sync</Text>
                  </Box>
                </Group>
                <Badge variant="light" color="violet" size="sm" radius="xl">
                  New
                </Badge>
              </Group>
            ) : (
              <Box>
                <Group justify="space-between" mb="lg">
                  <Group gap="sm">
                    <Box
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "rgba(124,58,237,0.15)",
                      }}
                    >
                      <Users size={18} color="var(--mantine-color-violet-5)" />
                    </Box>
                    <Box>
                      <Text size="sm" fw={600}>Start a Watch Party</Text>
                      <Text size="xs" c="dimmed">Watch in sync with friends</Text>
                    </Box>
                  </Group>
                  <Button
                    variant="subtle"
                    color="gray"
                    size="compact-sm"
                    radius="xl"
                    onClick={() => setExpanded(false)}
                  >
                    Close
                  </Button>
                </Group>

                <Group gap="md" mb="lg">
                  <Group gap={4}>
                    <Avatar size="md" radius="xl" color="violet">A</Avatar>
                    <Avatar size="md" radius="xl" color="blue">J</Avatar>
                    <Avatar size="md" radius="xl" color="green">S</Avatar>
                    <Avatar size="md" radius="xl" color="gray" style={{ border: "2px dashed rgba(255,255,255,0.2)" }}>
                      +
                    </Avatar>
                  </Group>
                  <Button
                    variant="light"
                    color="violet"
                    size="sm"
                    radius="xl"
                    leftSection={<Users size={14} />}
                  >
                    Invite Friends
                  </Button>
                </Group>

                <Group gap="sm">
                  <Button
                    variant="filled"
                    radius="md"
                    size="md"
                    style={{
                      background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
                      boxShadow: "0 4px 15px rgba(124,58,237,0.3)",
                    }}
                    leftSection={<Play size={16} fill="white" />}
                    onClick={() => setModalOpen(true)}
                  >
                    Start Party
                  </Button>
                  <ActionIcon variant="subtle" color="gray" size="lg" radius="xl">
                    <MessageCircle size={18} />
                  </ActionIcon>
                  <ActionIcon variant="subtle" color="gray" size="lg" radius="xl">
                    <Mic size={18} />
                  </ActionIcon>
                  <ActionIcon variant="subtle" color="gray" size="lg" radius="xl">
                    <Share2 size={18} />
                  </ActionIcon>
                </Group>
              </Box>
            )}
          </Paper>
        </motion.div>
      </Box>

      <CreateWatchPartyModal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        movieTvId={movieTvId}
        kind={kind}
        title={title}
        season={season}
        episode={episode}
      />
    </>
  );
}

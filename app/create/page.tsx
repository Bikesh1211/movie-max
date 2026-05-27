"use client";

import { useState } from "react";
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Modal,
  Paper,
  Stack,
  Text,
  Textarea,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  Camera,
  Clapperboard,
  Film,
  Image,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { EmptyState } from "@/components/ui/EmptyState";

const CREATE_OPTIONS = [
  { label: "Write a Review", icon: Film, description: "Share your thoughts on a movie", color: "cineSphereViolet" },
  { label: "Upload a Reel", icon: Clapperboard, description: "Short-form video about movies", color: "pink" },
  { label: "Create a Post", icon: Image, description: "Share your movie-related thoughts", color: "blue" },
  { label: "Start a Discussion", icon: MessageCircle, description: "Get a conversation going", color: "green" },
];

export default function CreatePage() {
  const [showReview, { open: openReview, close: closeReview }] = useDisclosure(false);
  const [reviewText, setReviewText] = useState("");

  return (
    <Box maw={640} mx="auto" py="md" px="md">
      <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        Create
      </Title>

      <Stack gap="md">
        {CREATE_OPTIONS.map((option) => (
          <Paper
            key={option.label}
            p="lg"
            radius="lg"
            withBorder
            style={{ cursor: "pointer" }}
            onClick={option.label === "Write a Review" ? openReview : undefined}
          >
            <Group gap="md">
              <Box
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "var(--mantine-radius-lg)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: `var(--mantine-color-${option.color}-light)`,
                  color: `var(--mantine-color-${option.color}-5)`,
                }}
              >
                <option.icon size={24} />
              </Box>
              <div style={{ flex: 1 }}>
                <Text fw={600}>{option.label}</Text>
                <Text size="sm" c="dimmed">
                  {option.description}
                </Text>
              </div>
            </Group>
          </Paper>
        ))}
      </Stack>

      {/* Review Composer Modal */}
      <Modal
        opened={showReview}
        onClose={closeReview}
        title="Write a Review"
        size="lg"
        radius="lg"
        centered
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Search for a movie to review...
          </Text>
          <Box
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {["★", "★", "★", "★", "★"].map((star, i) => (
              <ActionIcon
                key={i}
                variant="subtle"
                size="xl"
                color="yellow"
                style={{ cursor: "pointer" }}
              >
                <span style={{ fontSize: 28 }}>{star}</span>
              </ActionIcon>
            ))}
          </Box>
          <Textarea
            placeholder="Write your review..."
            minRows={6}
            autosize
            value={reviewText}
            onChange={(e) => setReviewText(e.currentTarget.value)}
          />
          <Group justify="space-between">
            <Button variant="subtle" leftSection={<Image size={16} />}>
              Add Images
            </Button>
            <Button
              variant="gradient"
              gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
              radius="xl"
              disabled={!reviewText.trim()}
            >
              Publish
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  );
}

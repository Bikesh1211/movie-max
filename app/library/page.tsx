"use client";

import { Box, Grid, Image, Paper, Tabs, Text, Title } from "@mantine/core";
import { Bookmark, Calendar, Edit3, FolderHeart } from "lucide-react";

import { EmptyState } from "@/components/ui/EmptyState";

const MOCK_WATCHLIST = [
  { id: 1, title: "Inception", year: "2010", poster: "https://picsum.photos/seed/inception/200/300" },
  { id: 2, title: "Dune: Part Two", year: "2024", poster: "https://picsum.photos/seed/dune2/200/300" },
  { id: 3, title: "Oppenheimer", year: "2023", poster: "https://picsum.photos/seed/oppenheimer/200/300" },
  { id: 7, title: "Parasite", year: "2019", poster: "https://picsum.photos/seed/parasite/200/300" },
];

export default function LibraryPage() {
  return (
    <Box maw={960} mx="auto" py="md" px="md">
      <Title order={2} mb="lg" style={{ fontFamily: "var(--font-display)" }}>
        My Library
      </Title>

      <Tabs defaultValue="watchlist">
        <Tabs.List grow mb="lg">
          <Tabs.Tab value="watchlist" leftSection={<Bookmark size={16} />}>
            Watchlist
          </Tabs.Tab>
          <Tabs.Tab value="diary" leftSection={<Calendar size={16} />}>
            Diary
          </Tabs.Tab>
          <Tabs.Tab value="collections" leftSection={<FolderHeart size={16} />}>
            Collections
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="watchlist">
          <Box mb="md">
            <Text size="sm" c="dimmed">
              {MOCK_WATCHLIST.length} movies
            </Text>
          </Box>
          <Grid>
            {MOCK_WATCHLIST.map((movie) => (
              <Grid.Col key={movie.id} span={{ base: 6, sm: 4, md: 3 }}>
                <Paper radius="md" style={{ overflow: "hidden" }}>
                  <Image
                    src={movie.poster}
                    alt={movie.title}
                    height={240}
                    fit="cover"
                  />
                  <Box p="xs">
                    <Text fw={500} size="sm" lineClamp={1}>
                      {movie.title}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {movie.year}
                    </Text>
                  </Box>
                </Paper>
              </Grid.Col>
            ))}
          </Grid>
        </Tabs.Panel>

        <Tabs.Panel value="diary">
          <EmptyState
            icon={Calendar}
            title="Your diary is empty"
            message="Movies you log as watched will appear here with dates and ratings."
            actionLabel="Browse Movies"
            actionHref="/search"
          />
        </Tabs.Panel>

        <Tabs.Panel value="collections">
          <EmptyState
            icon={FolderHeart}
            title="No collections yet"
            message="Create themed collections to organize your saved movies."
          />
        </Tabs.Panel>
      </Tabs>
    </Box>
  );
}

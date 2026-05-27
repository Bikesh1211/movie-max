"use client";

import { useState } from "react";
import {
  Anchor,
  Box,
  Grid,
  Group,
  Image,
  Paper,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { Clock, Film, Search as SearchIcon, TrendingUp, User } from "lucide-react";
import Link from "next/link";

const SEARCH_TABS = [
  { label: "Movies", value: "movies" },
  { label: "People", value: "people" },
  { label: "Reviews", value: "reviews" },
  { label: "Reels", value: "reels" },
];

const MOCK_TRENDING = [
  { id: 1, title: "Dune: Part Three", year: "2027", type: "Movie" },
  { id: 2, title: "The Batman II", year: "2027", type: "Movie" },
  { id: 3, title: "Oppenheimer", year: "2023", type: "Movie" },
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("movies");

  return (
    <Box maw={720} mx="auto" py="md" px="md">
      <TextInput
        placeholder="Search movies, people, reviews..."
        leftSection={<SearchIcon size={18} />}
        size="lg"
        radius="xl"
        value={query}
        onChange={(e) => setQuery(e.currentTarget.value)}
        autoFocus
        styles={{
          input: {
            background: "var(--mantine-color-cineSphereDark-1)",
            border: "1px solid var(--mantine-color-cineSphereDark-4)",
          },
        }}
      />

      {!query && (
        <Box mt="xl">
          <Group mb="md">
            <Clock size={18} />
            <Title order={5}>Recent Searches</Title>
          </Group>
          {["Inception", "Christopher Nolan", "Dune"].map((item) => (
            <Text
              key={item}
              size="sm"
              c="dimmed"
              style={{ cursor: "pointer", padding: "6px 0" }}
              onClick={() => setQuery(item)}
            >
              {item}
            </Text>
          ))}

          <Group mt="xl" mb="md">
            <TrendingUp size={18} />
            <Title order={5}>Trending</Title>
          </Group>
          <Grid>
            {MOCK_TRENDING.map((item) => (
              <Grid.Col key={item.id} span={{ base: 12, sm: 6 }}>
                <Paper p="sm" radius="md" withBorder>
                  <Group>
                    <Film size={20} />
                    <div>
                      <Text fw={500}>{item.title}</Text>
                      <Text size="xs" c="dimmed">
                        {item.year} · {item.type}
                      </Text>
                    </div>
                  </Group>
                </Paper>
              </Grid.Col>
            ))}
          </Grid>
        </Box>
      )}

      {query && (
        <>
          <Box mt="lg" mb="md">
            <SegmentedControl
              value={tab}
              onChange={setTab}
              data={SEARCH_TABS}
              radius="xl"
              size="sm"
              color="cineSphereViolet"
              fullWidth
              styles={{
                root: {
                  background: "var(--mantine-color-cineSphereDark-1)",
                  border: "1px solid var(--mantine-color-cineSphereDark-4)",
                },
              }}
            />
          </Box>

          <Box ta="center" py="xl">
            <SearchIcon size={48} style={{ opacity: 0.3 }} />
            <Text c="dimmed" mt="md">
              {tab === "movies" && "Search for movies by title, genre, or year."}
              {tab === "people" && "Find actors, directors, and users."}
              {tab === "reviews" && "Browse reviews by movie or user."}
              {tab === "reels" && "Discover reels tagged with your search."}
            </Text>
          </Box>
        </>
      )}
    </Box>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Card,
  Group,
  Text,
  TextInput,
  Title,
  Button,
  Image,
} from "@mantine/core";
import { BookOpen, Search, Shuffle } from "lucide-react";
import Link from "next/link";
import { tmdbImage } from "@/lib/tmdb/client";
import type { MovieQuote } from "@/lib/types";

function QuoteCard({ quote }: { quote: MovieQuote }) {
  return (
    <Card
      padding="lg"
      radius="lg"
      style={{
        background: "var(--mantine-color-cineSphereDark-2)",
        border: "1px solid var(--mantine-color-cineSphereDark-4)",
      }}
    >
      <Text
        size="lg"
        fw={500}
        style={{ fontStyle: "italic", lineHeight: 1.6 }}
      >
        &ldquo;{quote.quote}&rdquo;
      </Text>

      <Group gap="xs" mt="md">
        {quote.moviePosterPath && (
          <Image
            src={tmdbImage.poster(quote.moviePosterPath, "w92") ?? ""}
            alt={quote.movieTitle}
            w={36}
            h={54}
            fit="cover"
            radius="sm"
          />
        )}
        <Box>
          <Text
            size="sm"
            fw={600}
            component={Link}
            href={`/movies/${quote.movieId}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            {quote.movieTitle}
            {quote.movieReleaseDate && (
              <Text component="span" size="xs" c="dimmed">
                {" "}({quote.movieReleaseDate.slice(0, 4)})
              </Text>
            )}
          </Text>
          {quote.character && (
            <Text size="xs" c="dimmed">
              — {quote.character}{quote.actor ? ` (${quote.actor})` : ""}
            </Text>
          )}
        </Box>
      </Group>
    </Card>
  );
}

function QuoteGrid({ quotes }: { quotes: MovieQuote[] }) {
  if (!quotes.length) {
    return (
      <Box ta="center" py="xl">
        <BookOpen size={48} style={{ opacity: 0.3 }} />
        <Text c="dimmed" mt="md">No quotes found</Text>
      </Box>
    );
  }

  return (
    <Box
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
        gap: 16,
      }}
    >
      {quotes.map((q) => (
        <QuoteCard key={`${q.id}-${q.movieId}`} quote={q} />
      ))}
    </Box>
  );
}

export default function QuotesPage() {
  const [randomQuote, setRandomQuote] = useState<MovieQuote | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMode, setSearchMode] = useState<"title" | "keyword">("keyword");
  const [results, setResults] = useState<MovieQuote[] | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchRandom = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/quotes/random");
      const json = await res.json();
      setRandomQuote(json.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRandom();
  }, [fetchRandom]);

  const handleSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults(null);
      return;
    }
    setLoading(true);
    try {
      const param = searchMode === "title" ? "title" : "keyword";
      const res = await fetch(`/api/quotes?${param}=${encodeURIComponent(q)}&limit=30`);
      const json = await res.json();
      setResults(json.data || []);
    } finally {
      setLoading(false);
    }
  }, [searchMode]);

  return (
    <Box maw={1200} mx="auto" py="md" px="md">
      <Group justify="space-between" mb="lg" wrap="wrap" gap="md">
        <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
          Movie Quotes
        </Title>
        <Group gap="sm">
          <Button
            variant={searchMode === "keyword" ? "gradient" : "default"}
            size="xs"
            radius="xl"
            onClick={() => setSearchMode("keyword")}
            gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
          >
            By Keyword
          </Button>
          <Button
            variant={searchMode === "title" ? "gradient" : "default"}
            size="xs"
            radius="xl"
            onClick={() => setSearchMode("title")}
            gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
          >
            By Movie
          </Button>
        </Group>
      </Group>

      <Group mb="lg" wrap="wrap" gap="sm">
        <TextInput
          placeholder={
            searchMode === "title"
              ? "Search quotes by movie title..."
              : "Search quotes by keyword..."
          }
          leftSection={<Search size={16} />}
          value={searchQuery}
          onChange={(e) => {
            const q = e.currentTarget.value;
            setSearchQuery(q);
            handleSearch(q);
          }}
          radius="xl"
          style={{ flex: 1, minWidth: 240 }}
          styles={{
            input: {
              background: "var(--mantine-color-cineSphereDark-1)",
              border: "1px solid var(--mantine-color-cineSphereDark-4)",
            },
          }}
        />
        <Button
          variant="light"
          radius="xl"
          leftSection={<Shuffle size={16} />}
          onClick={fetchRandom}
          loading={loading}
        >
          Random Quote
        </Button>
      </Group>

      {results !== null ? (
        <Box>
          {searchQuery && (
            <Text size="sm" c="dimmed" mb="md">
              {results.length} quote{results.length !== 1 ? "s" : ""} for &ldquo;{searchQuery}&rdquo;
            </Text>
          )}
          {loading ? (
            <Text c="dimmed">Searching...</Text>
          ) : (
            <QuoteGrid quotes={results} />
          )}
        </Box>
      ) : randomQuote ? (
        <Box>
          <Text size="sm" c="dimmed" mb="md">Random quote of the moment</Text>
          <Box maw={600}>
            <QuoteCard quote={randomQuote} />
          </Box>
        </Box>
      ) : loading ? (
        <Text c="dimmed">Loading...</Text>
      ) : null}
    </Box>
  );
}

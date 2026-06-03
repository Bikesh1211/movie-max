"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Box,
  Card,
  Group,
  Image,
  SimpleGrid,
  Text,
  Title,
} from "@mantine/core";
import { Building2 } from "lucide-react";
import Link from "next/link";

const IMG_BASE = "https://image.tmdb.org/t/p";

interface MovieItem {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate: string;
  voteAverage: number;
}

interface CompanyDetail {
  id: number;
  name: string;
  logoPath: string | null;
  isStudio: boolean;
  originCountry: string | null;
}

export default function StudioDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [movies, setMovies] = useState<MovieItem[]>([]);
  const [company, setCompany] = useState<CompanyDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/discovery/companies?id=${id}&limit=50`).then((r) => r.json()),
      fetch("/api/discovery/companies?studioOnly=false").then((r) => r.json()),
    ])
      .then(([moviesJson, companiesJson]) => {
        setMovies(moviesJson.data || []);
        const companies = companiesJson.data || [];
        const c = companies.find((c: CompanyDetail) => c.id === Number(id));
        if (c) setCompany(c);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  return (
    <Box maw={1200} mx="auto" py="md" px="md">
      <Group gap="sm" mb="lg">
        {company?.logoPath ? (
          <Image
            src={`${IMG_BASE}/w92${company.logoPath}`}
            alt={company.name}
            w={36}
            h={36}
            fit="contain"
          />
        ) : (
          <Box
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, #8B5CF6, #6366F1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Building2 size={18} color="white" />
          </Box>
        )}
        <Title order={2} style={{ fontFamily: "var(--font-display)" }}>
          {company?.name || "Studio"}
        </Title>
      </Group>

      <Text size="sm" c="dimmed" mb="md">
        {movies.length} movies
      </Text>

      {loading ? (
        <Text c="dimmed">Loading...</Text>
      ) : (
        <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="md">
          {movies.map((m) => (
            <Card
              key={m.id}
              component={Link}
              href={`/movies/${m.id}`}
              padding={0}
              radius="lg"
              style={{ overflow: "hidden", textDecoration: "none" }}
            >
              <Card.Section>
                <Image
                  src={m.posterPath ? `${IMG_BASE}/w342${m.posterPath}` : "/placeholder-poster.svg"}
                  alt={m.title}
                  height={260}
                  fit="cover"
                />
              </Card.Section>
              <Box p="sm">
                <Text fw={600} size="sm" lineClamp={1} c="white">
                  {m.title}
                </Text>
                <Group gap={4} mt={2}>
                  <Text size="xs" c="dimmed">{m.releaseDate?.slice(0, 4) || "—"}</Text>
                  <Text size="xs" c="dimmed">·</Text>
                  <Text size="xs" c="yellow">★ {m.voteAverage?.toFixed(1)}</Text>
                </Group>
              </Box>
            </Card>
          ))}
        </SimpleGrid>
      )}
    </Box>
  );
}

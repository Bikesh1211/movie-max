"use client";

import { Box, Text, Group, Badge, Image, ActionIcon } from "@mantine/core";
import { motion } from "framer-motion";
import { Play, Bookmark, Star } from "lucide-react";
import Link from "next/link";

interface MovieCard {
  id: number;
  title: string;
  poster?: string;
  rating: number;
  year: string;
}

interface SimilarMoviesRowProps {
  title: string;
  movies: MovieCard[];
  subtitle?: string;
}

export function SimilarMoviesRow({ title, movies, subtitle }: SimilarMoviesRowProps) {
  if (movies.length === 0) return null;

  return (
    <Box mb="xl">
      <Group justify="space-between" mb="md">
        <Box>
          <Text fw={600} size="lg">{title}</Text>
          {subtitle && <Text size="xs" c="dimmed">{subtitle}</Text>}
        </Box>
        <Text size="xs" c="dimmed" style={{ cursor: "pointer" }}>
          See All
        </Text>
      </Group>

      <Box
        style={{
          display: "flex",
          gap: 12,
          overflowX: "auto",
          paddingBottom: 8,
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
        }}
        className="scrollbar-hide"
      >
        {movies.map((movie, index) => (
          <motion.div
            key={movie.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            style={{ flexShrink: 0, scrollSnapAlign: "start" }}
          >
            <Link href={`/movies/${movie.id}`} style={{ textDecoration: "none" }}>
              <Box
                style={{
                  position: "relative",
                  width: 160,
                  borderRadius: 10,
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "transform 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.04)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                {/* Poster */}
                <Box
                  style={{
                    width: 160,
                    height: 240,
                    borderRadius: 10,
                    overflow: "hidden",
                    background: "var(--mantine-color-cineSphereDark-2)",
                    position: "relative",
                  }}
                >
                  {movie.poster ? (
                    <Image
                      src={movie.poster}
                      alt={movie.title}
                      w={160}
                      h={240}
                      style={{ objectFit: "cover" }}
                    />
                  ) : (
                    <Box
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "linear-gradient(135deg, rgba(124,58,237,0.1), rgba(168,85,247,0.05))",
                      }}
                    >
                      <Text size="xs" c="dimmed" ta="center" px="xs">
                        {movie.title}
                      </Text>
                    </Box>
                  )}

                  {/* Overlay on hover */}
                  <Box
                    className="card-overlay"
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(0,0,0,0.5)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      opacity: 0,
                      transition: "opacity 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = "1";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = "0";
                    }}
                  >
                    <ActionIcon
                      variant="filled"
                      color="violet"
                      size="lg"
                      radius="xl"
                      style={{ boxShadow: "0 4px 15px rgba(124,58,237,0.4)" }}
                    >
                      <Play size={18} fill="white" />
                    </ActionIcon>
                  </Box>

                  {/* Rating badge */}
                  <Badge
                    size="sm"
                    variant="filled"
                    color="dark"
                    style={{
                      position: "absolute",
                      top: 6,
                      left: 6,
                      background: "rgba(0,0,0,0.6)",
                      backdropFilter: "blur(4px)",
                    }}
                    leftSection={
                      <Star size={10} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                    }
                  >
                    {movie.rating.toFixed(1)}
                  </Badge>
                </Box>

                {/* Info */}
                <Box mt={6} px={2}>
                  <Text size="sm" fw={500} lineClamp={1}>
                    {movie.title}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {movie.year}
                  </Text>
                </Box>
              </Box>
            </Link>
          </motion.div>
        ))}
      </Box>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .card-overlay {
          opacity: 0;
        }
        [style]:hover > .card-overlay {
          opacity: 1;
        }
      `}</style>
    </Box>
  );
}

"use client";

import { useState } from "react";
import { Box, Group, Text, Badge, Paper, Avatar, Stack, ScrollArea, Image, Button, ActionIcon } from "@mantine/core";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Star, MessageCircle, ChevronRight, Sparkles, ExternalLink, Camera, MessageSquareText, Lightbulb, Film, ListVideo } from "lucide-react";
import type { TMDBCastMember, TMDBVideo, TMDBKeyword, TMDBProductionCompany, TMDBMovieImage } from "@/lib/tmdb/types";
import type { MovieFact } from "@/lib/wikipedia/client";
import { tmdbImage } from "@/lib/tmdb/client";

export interface TabSection {
  id: string;
  label: string;
  count?: number;
}

const defaultTabs: TabSection[] = [
  { id: "overview", label: "Overview" },
  { id: "cast", label: "Cast" },
  { id: "more", label: "More" },
];

interface MovieTabsProps {
  tabs?: TabSection[];
  children: Record<string, React.ReactNode>;
  defaultTab?: string;
  morePills?: { id: string; label: string; icon?: React.ReactNode; count?: number }[];
  moreContent?: Record<string, React.ReactNode>;
}

export function MovieTabs({
  tabs = defaultTabs,
  children,
  defaultTab,
  morePills = [],
  moreContent = {},
}: MovieTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id || "");
  const [activeMorePill, setActiveMorePill] = useState(morePills[0]?.id || "");

  return (
    <Box>
      {/* Tab bar */}
      <Box
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          background: "rgba(11,11,15,0.85)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          marginBottom: 24,
        }}
      >
        <ScrollArea type="never" offsetScrollbars={false}>
          <Group gap={0} wrap="nowrap" style={{ minWidth: 0 }}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <Box
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    position: "relative",
                    padding: "14px 20px",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    userSelect: "none",
                    transition: "color 0.2s",
                    color: isActive ? "white" : "rgba(255,255,255,0.45)",
                  }}
                >
                  <Group gap={6}>
                    <Text size="sm" fw={isActive ? 600 : 400}>
                      {tab.label}
                    </Text>
                    {tab.count !== undefined && (
                      <Badge
                        size="xs"
                        variant={isActive ? "filled" : "outline"}
                        color={isActive ? "violet" : "gray"}
                        radius="xl"
                        style={{ fontWeight: 500 }}
                      >
                        {tab.count}
                      </Badge>
                    )}
                  </Group>
                  {isActive && (
                    <motion.div
                      layoutId="tab-indicator"
                      style={{
                        position: "absolute",
                        bottom: 0,
                        left: 12,
                        right: 12,
                        height: 2,
                        borderRadius: 1,
                        background:
                          "linear-gradient(90deg, #7c3aed, #a855f7)",
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                </Box>
              );
            })}
          </Group>
        </ScrollArea>
      </Box>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
        >
          {activeTab === "more" ? (
            <Box>
              {/* Sub-pills */}
              {morePills.length > 0 && (
                <Group gap={6} mb="lg" wrap="wrap">
                  {morePills.map((pill) => {
                    const isActive = activeMorePill === pill.id;
                    return (
                      <Box
                        key={pill.id}
                        onClick={() => setActiveMorePill(pill.id)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "8px 16px",
                          borderRadius: 100,
                          cursor: "pointer",
                          transition: "all 0.2s",
                          background: isActive
                            ? "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(168,85,247,0.1))"
                            : "rgba(255,255,255,0.04)",
                          border: isActive
                            ? "1px solid rgba(124,58,237,0.3)"
                            : "1px solid rgba(255,255,255,0.06)",
                        }}
                      >
                        {pill.icon}
                        <Text
                          size="sm"
                          fw={isActive ? 600 : 400}
                          c={isActive ? "white" : "rgba(255,255,255,0.6)"}
                        >
                          {pill.label}
                        </Text>
                        {pill.count !== undefined && (
                          <Badge
                            size="xs"
                            variant={isActive ? "filled" : "outline"}
                            color={isActive ? "violet" : "gray"}
                            radius="xl"
                          >
                            {pill.count}
                          </Badge>
                        )}
                      </Box>
                    );
                  })}
                </Group>
              )}

              {/* Sub-pill content */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMorePill}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                >
                  {moreContent[activeMorePill] || (
                    <Text c="dimmed">Nothing here yet</Text>
                  )}
                </motion.div>
              </AnimatePresence>
            </Box>
          ) : (
            children[activeTab] || <Text c="dimmed">Nothing here yet</Text>
          )}
        </motion.div>
      </AnimatePresence>
    </Box>
  );
}

// ─── Tab content components ───

interface OverviewTabProps {
  overview: string;
  director?: { name: string; id: number } | null;
  writerNames?: string[];
  cast: TMDBCastMember[];
  budget?: string;
  revenue?: string;
  productionCompanies?: TMDBProductionCompany[];
  originalLanguage?: string;
  status?: string;
  releaseDate?: string;
  spokenLanguages?: string;
  countries?: string;
  popularity?: number;
  keywords?: TMDBKeyword[];
  watchProviders?: React.ReactNode;
}

export function OverviewTab({
  overview,
  director,
  writerNames,
  cast,
  budget,
  revenue,
  productionCompanies,
  originalLanguage,
  status,
  releaseDate,
  spokenLanguages,
  countries,
  popularity,
  keywords,
  watchProviders,
}: OverviewTabProps) {
  return (
    <Box>
      {/* Synopsis */}
      <Box mb="xl">
        <Text fw={600} size="lg" mb="sm">Synopsis</Text>
        <Text c="dimmed" style={{ lineHeight: 1.7, maxWidth: 720 }}>
          {overview || "No overview available."}
        </Text>
        <Group gap="md" mt="md">
          {director && (
            <Box>
              <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Director</Text>
              <Text size="sm" fw={500}>{director.name}</Text>
            </Box>
          )}
          {writerNames && writerNames.length > 0 && (
            <Box>
              <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Writers</Text>
              <Text size="sm" fw={500}>{writerNames.join(", ")}</Text>
            </Box>
          )}
        </Group>
      </Box>

      {/* Box Office */}
      {(budget || revenue) && (
        <Box mb="xl">
          <Text fw={600} size="lg" mb="sm">Box Office</Text>
          <Group gap="md">
            {budget && (
              <Paper p="md" radius="md" style={{ flex: 1, background: "var(--mantine-color-cineSphereDark-2)", minWidth: 140 }}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Budget</Text>
                <Text fw={700} size="xl" mt={4}>{budget}</Text>
              </Paper>
            )}
            {revenue && (
              <Paper p="md" radius="md" style={{ flex: 1, background: "var(--mantine-color-cineSphereDark-2)", minWidth: 140 }}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Revenue</Text>
                <Text fw={700} size="xl" mt={4}>{revenue}</Text>
              </Paper>
            )}
          </Group>
        </Box>
      )}

      {/* Production */}
      {productionCompanies && productionCompanies.length > 0 && (
        <Box mb="xl">
          <Text fw={600} size="lg" mb="sm">Production</Text>
          <Group gap="md">
            {productionCompanies.map((company) => (
              <Paper
                key={company.id}
                p="md"
                radius="md"
                style={{
                  background: "var(--mantine-color-cineSphereDark-2)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  flex: "0 0 auto",
                }}
              >
                {company.logo_path ? (
                  <Image
                    src={tmdbImage.logo(company.logo_path)}
                    alt={company.name}
                    h={28}
                    w="auto"
                    style={{ objectFit: "contain" }}
                  />
                ) : (
                  <Box style={{ width: 40, height: 28, background: "var(--mantine-color-cineSphereDark-3)", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Text size="xs" c="dimmed">{company.name.charAt(0)}</Text>
                  </Box>
                )}
                <Box>
                  <Text size="sm" fw={500}>{company.name}</Text>
                </Box>
              </Paper>
            ))}
          </Group>
        </Box>
      )}

      {/* Details grid */}
      <Box mb="xl">
        <Text fw={600} size="lg" mb="sm">Details</Text>
        <Box style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {originalLanguage && (
            <Box>
              <Text size="sm" c="dimmed">Original Language</Text>
              <Text size="sm">{originalLanguage}</Text>
            </Box>
          )}
          {status && (
            <Box>
              <Text size="sm" c="dimmed">Status</Text>
              <Text size="sm">{status}</Text>
            </Box>
          )}
          {releaseDate && (
            <Box>
              <Text size="sm" c="dimmed">Release Date</Text>
              <Text size="sm">{releaseDate}</Text>
            </Box>
          )}
          {spokenLanguages && (
            <Box>
              <Text size="sm" c="dimmed">Spoken Languages</Text>
              <Text size="sm">{spokenLanguages}</Text>
            </Box>
          )}
          {countries && (
            <Box>
              <Text size="sm" c="dimmed">Countries</Text>
              <Text size="sm">{countries}</Text>
            </Box>
          )}
          {popularity && popularity > 0 && (
            <Box>
              <Text size="sm" c="dimmed">Popularity</Text>
              <Text size="sm">{Math.round(popularity)}</Text>
            </Box>
          )}
        </Box>
      </Box>

      {/* Keywords */}
      {keywords && keywords.length > 0 && (
        <Box mb="xl">
          <Text fw={600} size="lg" mb="sm">Keywords</Text>
          <Group gap={4}>
            {keywords.map((kw) => (
              <Badge key={kw.id} variant="filled" radius="xl" size="sm" color="violet">
                {kw.name}
              </Badge>
            ))}
          </Group>
        </Box>
      )}

      {/* Watch Providers */}
      {watchProviders && (
        <Box mb="xl">
          <Text fw={600} size="lg" mb="sm">Where to Watch</Text>
          {watchProviders}
        </Box>
      )}
    </Box>
  );
}

interface CastTabProps {
  cast: TMDBCastMember[];
  onPersonClick?: (id: number) => void;
  crew?: { name: string; job: string; id: number; profile_path?: string | null }[];
}

export function CastTab({ cast, onPersonClick, crew }: CastTabProps) {
  if (cast.length === 0) {
    return <Text c="dimmed">No cast information available.</Text>;
  }

  return (
    <Box>
      <Text fw={600} size="lg" mb="md">
        Cast ({cast.length})
      </Text>
      <Box
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          gap: 16,
        }}
      >
        {cast.map((actor) => (
          <motion.div
            key={actor.id}
            whileHover={{ scale: 1.03, y: -4 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Paper
              p="sm"
              radius="md"
              style={{
                background: "var(--mantine-color-cineSphereDark-2)",
                cursor: onPersonClick ? "pointer" : undefined,
                textAlign: "center",
                overflow: "hidden",
              }}
              onClick={() => onPersonClick?.(actor.id)}
            >
              <Box
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  overflow: "hidden",
                  margin: "0 auto 8px",
                  border: "2px solid rgba(124,58,237,0.2)",
                }}
              >
                <Image
                  src={tmdbImage.profile(actor.profile_path) ?? ""}
                  alt={actor.name}
                  w={80}
                  h={80}
                  style={{ objectFit: "cover" }}
                />
              </Box>
              <Text size="sm" fw={500} lineClamp={1}>
                {actor.name}
              </Text>
              <Text size="xs" c="dimmed" lineClamp={1}>
                {actor.character}
              </Text>
            </Paper>
          </motion.div>
        ))}
      </Box>

      {crew && crew.length > 0 && (
        <Box mt="xl">
          <Text fw={600} size="lg" mb="md">Crew</Text>
          <Group gap="md">
            {crew.map((c) => (
              <Paper
                key={`${c.id}-${c.job}`}
                p="sm"
                radius="md"
                style={{ background: "var(--mantine-color-cineSphereDark-2)", cursor: onPersonClick ? "pointer" : undefined }}
                onClick={() => onPersonClick?.(c.id)}
              >
                <Text size="sm" fw={500}>{c.name}</Text>
                <Text size="xs" c="dimmed">{c.job}</Text>
              </Paper>
            ))}
          </Group>
        </Box>
      )}
    </Box>
  );
}

interface ReviewsTabProps {
  reviews: React.ReactNode;
  writeReview?: React.ReactNode;
  stats?: {
    average: number;
    total: number;
    distribution: Record<number, number>;
  };
}

export function ReviewsTab({ reviews, writeReview, stats }: ReviewsTabProps) {
  return (
    <Box>
      {stats && (
        <Paper p="lg" radius="md" mb="xl" style={{ background: "var(--mantine-color-cineSphereDark-2)" }}>
          <Group gap="xl" mb="md">
            <Box ta="center">
              <Text
                style={{
                  fontSize: 48,
                  fontWeight: 700,
                  lineHeight: 1,
                  background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {stats.average.toFixed(1)}
              </Text>
              <Group gap={2} justify="center" mt={4}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={14}
                    fill={s <= Math.round(stats.average) ? "var(--mantine-color-yellow-5)" : "none"}
                    color="var(--mantine-color-yellow-5)"
                  />
                ))}
              </Group>
              <Text size="xs" c="dimmed" mt={4}>{stats.total} reviews</Text>
            </Box>

            <Box style={{ flex: 1 }}>
              {[5, 4, 3, 2, 1].map((star) => {
                const count = stats.distribution[star] || 0;
                const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
                return (
                  <Group key={star} gap="xs" mb={4}>
                    <Text size="xs" style={{ width: 20 }}>{star}</Text>
                    <Star size={10} fill="var(--mantine-color-yellow-5)" color="var(--mantine-color-yellow-5)" />
                    <Box
                      style={{
                        flex: 1,
                        height: 6,
                        borderRadius: 3,
                        background: "rgba(255,255,255,0.06)",
                        overflow: "hidden",
                      }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        style={{
                          height: "100%",
                          borderRadius: 3,
                          background: "linear-gradient(90deg, #7c3aed, #a855f7)",
                        }}
                      />
                    </Box>
                    <Text size="xs" c="dimmed" style={{ width: 30, textAlign: "right" }}>
                      {count}
                    </Text>
                  </Group>
                );
              })}
            </Box>
          </Group>
        </Paper>
      )}

      {writeReview}
      {reviews}
    </Box>
  );
}

interface DiscussionsTabProps {
  discussions: {
    id: string;
    user: { name: string; username: string; avatar: string };
    content: string;
    likes: number;
    comments: number;
    timestamp: string;
    type: string;
  }[];
}

export function DiscussionsTab({ discussions }: DiscussionsTabProps) {
  return (
    <Box>
      <Text fw={600} size="lg" mb="md">Community Discussions</Text>
      {discussions.length === 0 ? (
        <Text c="dimmed">No discussions yet.</Text>
      ) : (
        <Stack gap="md">
          {discussions.map((post) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Paper
                p="md"
                radius="md"
                style={{ background: "var(--mantine-color-cineSphereDark-2)" }}
              >
                <Group gap="sm" mb="xs">
                  <Avatar src={post.user.avatar} alt={post.user.name} size={32} radius="xl" color="violet">
                    {post.user.name.charAt(0)}
                  </Avatar>
                  <Box style={{ flex: 1 }}>
                    <Text size="sm" fw={500}>{post.user.name}</Text>
                    <Text size="xs" c="dimmed">{post.user.username} · {post.timestamp}</Text>
                  </Box>
                  <Badge variant="light" size="sm" radius="xl" color="violet" tt="capitalize">
                    {post.type}
                  </Badge>
                </Group>
                <Text size="sm" style={{ lineHeight: 1.6 }}>{post.content}</Text>
                <Group gap="md" mt="sm">
                  <Group gap={4}>
                    <Heart size={14} style={{ color: "var(--mantine-color-dimmed)" }} />
                    <Text size="xs" c="dimmed">{post.likes}</Text>
                  </Group>
                  <Group gap={4}>
                    <MessageCircle size={14} style={{ color: "var(--mantine-color-dimmed)" }} />
                    <Text size="xs" c="dimmed">{post.comments}</Text>
                  </Group>
                </Group>
              </Paper>
            </motion.div>
          ))}
        </Stack>
      )}
    </Box>
  );
}

interface MediaTabProps {
  backdrops: TMDBMovieImage[];
  posters: TMDBMovieImage[];
  kind: "movie" | "tv";
  movieId: number;
}

export function MediaTab({ backdrops, posters, kind, movieId }: MediaTabProps) {
  if (backdrops.length === 0 && posters.length === 0) {
    return <Text c="dimmed">No media available.</Text>;
  }

  return (
    <Box>
      {backdrops.length > 0 && (
        <Box mb="xl">
          <Text size="sm" c="dimmed" mb="sm" tt="uppercase" fw={600}>
            Wallpapers ({backdrops.length})
          </Text>
          <ScrollArea>
            <Group gap="sm" wrap="nowrap">
              {backdrops.slice(0, 8).map((img, i) => (
                <Box
                  key={i}
                  style={{
                    flexShrink: 0,
                    width: 280,
                    height: 158,
                    borderRadius: 8,
                    overflow: "hidden",
                    cursor: "pointer",
                  }}
                >
                  <Image
                    src={tmdbImage.backdrop(img.file_path, "w780") || ""}
                    alt=""
                    w={280}
                    h={158}
                    style={{ objectFit: "cover" }}
                  />
                </Box>
              ))}
            </Group>
          </ScrollArea>
        </Box>
      )}

      {posters.length > 0 && (
        <Box mb="xl">
          <Text size="sm" c="dimmed" mb="sm" tt="uppercase" fw={600}>
            Posters ({posters.length})
          </Text>
          <ScrollArea>
            <Group gap="sm" wrap="nowrap">
              {posters.slice(0, 8).map((img, i) => (
                <Box
                  key={i}
                  style={{
                    flexShrink: 0,
                    width: 140,
                    height: 210,
                    borderRadius: 8,
                    overflow: "hidden",
                    cursor: "pointer",
                  }}
                >
                  <Image
                    src={tmdbImage.poster(img.file_path, "w342") || ""}
                    alt=""
                    w={140}
                    h={210}
                    style={{ objectFit: "cover" }}
                  />
                </Box>
              ))}
            </Group>
          </ScrollArea>
        </Box>
      )}

      <Button
        variant="subtle"
        color="violet"
        radius="xl"
        size="sm"
        rightSection={<ChevronRight size={14} />}
        component="a"
        href={`/${kind === "movie" ? "movies" : "tv"}/${movieId}/media`}
      >
        View all media
      </Button>
    </Box>
  );
}

interface TriviaTabProps {
  facts: MovieFact[];
}

export function TriviaTab({ facts }: TriviaTabProps) {
  if (facts.length === 0) {
    return <Text c="dimmed">No trivia available.</Text>;
  }

  return (
    <Box>
      <Text fw={600} size="lg" mb="md">Facts & Trivia</Text>
      <Stack gap="md">
        {facts.map((fact) => (
          <Paper
            key={fact.id}
            p="md"
            radius="md"
            style={{ background: "var(--mantine-color-cineSphereDark-2)" }}
          >
            <Group gap="xs" mb="xs">
              <Badge variant="light" radius="xl" size="sm" color="violet">
                {fact.type.replace(/_/g, " ")}
              </Badge>
            </Group>
            <Text fw={600} size="sm" mb={4}>{fact.heading}</Text>
            <Text size="sm" c="dimmed" style={{ lineHeight: 1.7 }}>
              {fact.content.slice(0, 600)}
              {fact.content.length > 600 && "..."}
            </Text>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
}

interface RecommendationsTabProps {
  similar: React.ReactNode;
  aiRecs?: React.ReactNode;
}

export function RecommendationsTab({ similar, aiRecs }: RecommendationsTabProps) {
  return (
    <Box>
      {similar}
      {aiRecs && <Box mt="xl">{aiRecs}</Box>}
    </Box>
  );
}

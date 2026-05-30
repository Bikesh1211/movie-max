"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  Badge,
  Box,
  Button,
  Group,
  Image,
  Paper,
  ScrollArea,
  SegmentedControl,
  Stack,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import {
  Calendar,
  ExternalLink,
  Film,
  MapPin,
  Star,
  Tv,
} from "lucide-react";
import Link from "next/link";

import { tmdbImage } from "@/lib/tmdb/client";
import type {
  TMDBPerson,
  TMDBPersonCombinedCredit,
  TMDBPersonCreditsResponse,
  TMDBExternalIds,
  TMDBPersonImage,
  PersonCollaborations,
  PersonCollaborator,
} from "@/lib/tmdb/types";

interface PersonResponse {
  person: TMDBPerson;
  combinedCredits: TMDBPersonCreditsResponse;
  externalIds: TMDBExternalIds;
  images: TMDBPersonImage[];
  collaborations: PersonCollaborations;
}

function getItemTitle(credit: TMDBPersonCombinedCredit): string {
  return credit.title || credit.name || "Untitled";
}

function getItemDate(credit: TMDBPersonCombinedCredit): string {
  return credit.release_date || credit.first_air_date || "";
}

function getItemYear(credit: TMDBPersonCombinedCredit): string {
  const d = getItemDate(credit);
  return d ? d.slice(0, 4) : "—";
}

function formatAge(birthday: string, deathday?: string | null): string {
  const birth = new Date(birthday);
  const end = deathday ? new Date(deathday) : new Date();
  const age = Math.floor((end.getTime() - birth.getTime()) / 31557600000);
  return `${age} years old`;
}

function SkeletonBar({ width }: { width: number }) {
  return (
    <Box
      style={{
        height: 20,
        width: `${width}%`,
        borderRadius: 4,
        background: "var(--mantine-color-cineSphereDark-2)",
      }}
    />
  );
}

export default function PersonDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<PersonResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [filmTab, setFilmTab] = useState<string>("all");

  useEffect(() => {
    fetch(`/api/person/${id}`)
      .then((r) => r.json())
      .then((json) => { setData(json.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const filteredCredits = useMemo(() => {
    if (!data) return { all: [], acting: [], crew: [] };
    const all = [...data.combinedCredits.cast, ...data.combinedCredits.crew]
      .filter((c) => getItemDate(c))
      .sort((a, b) => {
        const da = getItemDate(a);
        const db = getItemDate(b);
        if (!da && !db) return 0;
        if (!da) return 1;
        if (!db) return -1;
        return db.localeCompare(da);
      });

    const acting = data.combinedCredits.cast
      .filter((c) => getItemDate(c))
      .sort((a, b) => {
        const da = getItemDate(a);
        const db = getItemDate(b);
        if (!da && !db) return 0;
        if (!da) return 1;
        if (!db) return -1;
        return db.localeCompare(da);
      });

    const crewMap = new Map<string, TMDBPersonCombinedCredit[]>();
    data.combinedCredits.crew
      .filter((c) => getItemDate(c))
      .sort((a, b) => {
        const da = getItemDate(a);
        const db = getItemDate(b);
        if (!da && !db) return 0;
        if (!da) return 1;
        if (!db) return -1;
        return db.localeCompare(da);
      })
      .forEach((c) => {
        const dept = c.department || "Other";
        if (!crewMap.has(dept)) crewMap.set(dept, []);
        crewMap.get(dept)!.push(c);
      });

    return { all, acting, crew: crewMap };
  }, [data]);

  if (loading) {
    return (
      <Box>
        <Box style={{ height: 300, background: "var(--mantine-color-cineSphereDark-2)" }} />
        <Box maw={1280} mx="auto" px="md" py="xl">
          <Stack gap="md">
            {[60, 80, 40, 90, 50].map((w, i) => (
              <SkeletonBar key={i} width={w} />
            ))}
          </Stack>
        </Box>
      </Box>
    );
  }

  if (!data) {
    return <Box ta="center" py="xl"><Text c="dimmed">Person not found</Text></Box>;
  }

  const { person, externalIds, images, collaborations } = data;
  const photo = tmdbImage.profile(person.profile_path, "h632");
  const allCredits = [...data.combinedCredits.cast, ...data.combinedCredits.crew];
  const knownFor = [...allCredits]
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 10)
    .filter((c, i, arr) => arr.findIndex((x) => x.id === c.id) === i);

  return (
    <Box>
      {/* Hero */}
      <Box
        style={{
          position: "relative",
          background: "linear-gradient(135deg, var(--mantine-color-cineSphereDark-2) 0%, var(--mantine-color-cineSphereDark-1) 100%)",
          padding: "60px 24px 40px",
        }}
      >
        <Box maw={1280} mx="auto">
          <Group align="flex-end" gap="xl" wrap="nowrap">
            {photo && (
              <Box visibleFrom="sm" style={{ flexShrink: 0 }}>
                <Image
                  src={photo}
                  alt={person.name}
                  w={200}
                  h={300}
                  radius="lg"
                  style={{ objectFit: "cover", boxShadow: "0 8px 30px rgba(0,0,0,0.6)" }}
                />
              </Box>
            )}
            <Box style={{ flex: 1 }}>
              <Title order={1} style={{ fontFamily: "var(--font-display)", fontSize: 42, lineHeight: 1.1 }}>
                {person.name}
              </Title>
              <Group gap="xs" mt="xs">
                <Badge variant="light" radius="xl" size="sm" color="violet">
                  {person.known_for_department}
                </Badge>
                <Text size="sm" c="dimmed">·</Text>
                <Text size="sm">{allCredits.length} credits</Text>
              </Group>

              <Group gap="lg" mt="md">
                {person.birthday && (
                  <Group gap={6}>
                    <Calendar size={16} />
                    <Box>
                      <Text size="sm" fw={500}>{person.birthday}</Text>
                      <Text size="xs" c="dimmed">{formatAge(person.birthday, person.deathday)}</Text>
                    </Box>
                  </Group>
                )}
                {person.place_of_birth && (
                  <Group gap={6}>
                    <MapPin size={16} />
                    <Text size="sm">{person.place_of_birth}</Text>
                  </Group>
                )}
                {person.deathday && (
                  <Group gap={6}>
                    <Text size="sm" c="red">† {person.deathday}</Text>
                  </Group>
                )}
              </Group>

              {/* Social links */}
              <Group gap="xs" mt="md">
                {externalIds?.imdb_id && (
                  <Tooltip label="IMDb">
                    <Button
                      component="a"
                      href={`https://www.imdb.com/name/${externalIds.imdb_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="subtle"
                      size="compact-sm"
                      radius="xl"
                    >
                      IMDb
                    </Button>
                  </Tooltip>
                )}
                {externalIds?.instagram_id && (
                  <Tooltip label="Instagram">
                    <Button
                      component="a"
                      href={`https://instagram.com/${externalIds.instagram_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="subtle"
                      size="compact-sm"
                      radius="xl"
                    >
                      Instagram
                    </Button>
                  </Tooltip>
                )}
                {externalIds?.twitter_id && (
                  <Tooltip label="Twitter / X">
                    <Button
                      component="a"
                      href={`https://twitter.com/${externalIds.twitter_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="subtle"
                      size="compact-sm"
                      radius="xl"
                    >
                      X / Twitter
                    </Button>
                  </Tooltip>
                )}
                {externalIds?.facebook_id && (
                  <Tooltip label="Facebook">
                    <Button
                      component="a"
                      href={`https://facebook.com/${externalIds.facebook_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="subtle"
                      size="compact-sm"
                      radius="xl"
                    >
                      Facebook
                    </Button>
                  </Tooltip>
                )}
                {person.homepage && (
                  <Tooltip label="Official Website">
                    <Button
                      component="a"
                      href={person.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="subtle"
                      size="compact-sm"
                      radius="xl"
                    >
                      Website
                    </Button>
                  </Tooltip>
                )}
              </Group>
            </Box>
          </Group>
        </Box>
      </Box>

      {/* Content */}
      <Box maw={1280} mx="auto" px="md" py="xl">
        <Stack>

          {/* Known For */}
          {knownFor.length > 0 && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Known For</Text>
              <ScrollArea>
                <Group gap="md" wrap="nowrap">
                  {knownFor.map((credit) => (
                    <Paper
                      key={`${credit.credit_id}-${credit.id}`}
                      component={Link}
                      href={`/${credit.media_type === "movie" ? "movies" : "tv"}/${credit.id}`}
                      p={0}
                      radius="md"
                      style={{
                        minWidth: 140,
                        overflow: "hidden",
                        background: "var(--mantine-color-cineSphereDark-2)",
                        textDecoration: "none",
                        flexShrink: 0,
                      }}
                    >
                      {credit.poster_path ? (
                        <Image
                          src={tmdbImage.poster(credit.poster_path, "w185")}
                          alt={getItemTitle(credit)}
                          h={200}
                          style={{ objectFit: "cover" }}
                        />
                      ) : (
                        <Box style={{ height: 200, background: "var(--mantine-color-cineSphereDark-3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {credit.media_type === "movie" ? <Film size={24} /> : <Tv size={24} />}
                        </Box>
                      )}
                      <Box p="xs">
                        <Text size="xs" fw={500} lineClamp={1}>{getItemTitle(credit)}</Text>
                        <Text size="xs" c="dimmed">{getItemYear(credit)}</Text>
                      </Box>
                    </Paper>
                  ))}
                </Group>
              </ScrollArea>
            </Box>
          )}

          {/* Biography */}
          {person.biography && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Biography</Text>
              <Text c="dimmed" style={{ lineHeight: 1.7, whiteSpace: "pre-line" }}>
                {person.biography}
              </Text>
            </Box>
          )}

          {/* Filmography */}
          <Box mb="xl">
            <Group justify="space-between" mb="sm">
              <Text fw={600} size="lg">Filmography</Text>
            </Group>
            <SegmentedControl
              value={filmTab}
              onChange={setFilmTab}
              data={[
                { label: `All (${filteredCredits.all.length})`, value: "all" },
                { label: `Acting (${filteredCredits.acting.length})`, value: "acting" },
                { label: `Crew (${data.combinedCredits.crew.length})`, value: "crew" },
              ]}
              radius="xl"
              size="xs"
              color="cineSphereViolet"
              mb="md"
              styles={{
                root: {
                  background: "var(--mantine-color-cineSphereDark-1)",
                  border: "1px solid var(--mantine-color-cineSphereDark-4)",
                },
              }}
            />

            {filmTab === "all" && (
              <Stack gap="xs">
                {filteredCredits.all.map((credit, i) => (
                  <FilmographyRow key={`${credit.credit_id}-${i}`} credit={credit} />
                ))}
              </Stack>
            )}

            {filmTab === "acting" && (
              <Stack gap="xs">
                {filteredCredits.acting.map((credit, i) => (
                  <FilmographyRow key={`${credit.credit_id}-${i}`} credit={credit} />
                ))}
              </Stack>
            )}

            {filmTab === "crew" && (
              <Stack gap="lg">
                {[...filteredCredits.crew.entries()].map(([dept, credits]) => (
                  <Box key={dept}>
                    <Text fw={600} size="sm" mb="xs" tt="uppercase" c="dimmed">{dept}</Text>
                    <Stack gap="xs">
                      {credits.map((credit, i) => (
                        <FilmographyRow key={`${credit.credit_id}-${i}`} credit={credit} />
                      ))}
                    </Stack>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>

          {/* Collaborations */}
          {(collaborations.coActors.length > 0 || collaborations.frequentDirectors.length > 0) && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Frequent Collaborators</Text>

              {collaborations.coActors.length > 0 && (
                <Box mb="md">
                  <Text size="sm" c="dimmed" mb="xs">Co-Actors</Text>
                  <ScrollArea>
                    <Group gap="md" wrap="nowrap">
                      {collaborations.coActors.map((actor) => (
                        <Paper
                          key={actor.personId}
                          component={Link}
                          href={`/person/${actor.personId}`}
                          p="sm"
                          radius="md"
                          style={{
                            minWidth: 120,
                            background: "var(--mantine-color-cineSphereDark-2)",
                            textDecoration: "none",
                            flexShrink: 0,
                          }}
                        >
                          <Image
                            src={tmdbImage.profile(actor.profile_path) ?? ""}
                            alt={actor.name}
                            w={80}
                            h={80}
                            radius="xl"
                            style={{ objectFit: "cover", margin: "0 auto" }}
                          />
                          <Text size="xs" fw={500} ta="center" mt={4} lineClamp={1}>{actor.name}</Text>
                          <Text size="xs" c="dimmed" ta="center">{actor.count} {actor.count === 1 ? "project" : "projects"}</Text>
                        </Paper>
                      ))}
                    </Group>
                  </ScrollArea>
                </Box>
              )}

              {collaborations.frequentDirectors.length > 0 && (
                <Box>
                  <Text size="sm" c="dimmed" mb="xs">Directors</Text>
                  <ScrollArea>
                    <Group gap="md" wrap="nowrap">
                      {collaborations.frequentDirectors.map((dir) => (
                        <Paper
                          key={dir.personId}
                          component={Link}
                          href={`/person/${dir.personId}`}
                          p="sm"
                          radius="md"
                          style={{
                            minWidth: 120,
                            background: "var(--mantine-color-cineSphereDark-2)",
                            textDecoration: "none",
                            flexShrink: 0,
                          }}
                        >
                          <Image
                            src={tmdbImage.profile(dir.profile_path) ?? ""}
                            alt={dir.name}
                            w={80}
                            h={80}
                            radius="xl"
                            style={{ objectFit: "cover", margin: "0 auto" }}
                          />
                          <Text size="xs" fw={500} ta="center" mt={4} lineClamp={1}>{dir.name}</Text>
                          <Text size="xs" c="dimmed" ta="center">{dir.count} {dir.count === 1 ? "project" : "projects"}</Text>
                        </Paper>
                      ))}
                    </Group>
                  </ScrollArea>
                </Box>
              )}
            </Box>
          )}

          {/* Photos */}
          {images.length > 0 && (
            <Box mb="xl">
              <Text fw={600} size="lg" mb="sm">Photos</Text>
              <ScrollArea>
                <Group gap="md" wrap="nowrap">
                  {images.map((img, i) => (
                    <Image
                      key={i}
                      src={tmdbImage.profile(img.file_path, "w185")}
                      alt={`${person.name} photo ${i + 1}`}
                      h={200}
                      w="auto"
                      radius="md"
                      style={{ objectFit: "cover", flexShrink: 0 }}
                    />
                  ))}
                </Group>
              </ScrollArea>
            </Box>
          )}
        </Stack>
      </Box>
    </Box>
  );
}

function FilmographyRow({ credit }: { credit: TMDBPersonCombinedCredit }) {
  const title = getItemTitle(credit);
  const year = getItemYear(credit);
  const poster = tmdbImage.poster(credit.poster_path, "w92");
  const href = `/${credit.media_type === "movie" ? "movies" : "tv"}/${credit.id}`;

  return (
    <Paper
      component={Link}
      href={href}
      p="xs"
      radius="md"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: "var(--mantine-color-cineSphereDark-2)",
        textDecoration: "none",
      }}
    >
      {poster ? (
        <Image src={poster} alt={title} w={50} h={75} radius="sm" style={{ objectFit: "cover", flexShrink: 0 }} />
      ) : (
        <Box style={{ width: 50, height: 75, borderRadius: 4, background: "var(--mantine-color-cineSphereDark-3)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {credit.media_type === "movie" ? <Film size={16} /> : <Tv size={16} />}
        </Box>
      )}
      <Box style={{ flex: 1, minWidth: 0 }}>
        <Text size="sm" fw={500} lineClamp={1}>{title}</Text>
        <Group gap={4}>
          {credit.character && <Text size="xs" c="dimmed">as {credit.character}</Text>}
          {credit.job && <Text size="xs" c="dimmed">{credit.job}</Text>}
          {credit.character && credit.job && <Text size="xs" c="dimmed">·</Text>}
          <Text size="xs" c="dimmed">{year}</Text>
        </Group>
      </Box>
      <Group gap={4} style={{ flexShrink: 0 }}>
        {credit.media_type === "tv" && (
          <Badge variant="outline" radius="sm" size="xs" color="blue">TV</Badge>
        )}
        {credit.episode_count && credit.episode_count > 0 && (
          <Text size="xs" c="dimmed">{credit.episode_count} eps</Text>
        )}
      </Group>
    </Paper>
  );
}

import { tmdbFetch } from "@/lib/tmdb/fetch";
import type { TMDBMovieListItem } from "@/lib/tmdb/types";
import { FloatingPosters } from "@/components/auth/FloatingPosters";
import { Box, Center, Title } from "@mantine/core";

interface Poster {
  src: string;
  title: string;
}

async function getTrendingPosters(): Promise<Poster[]> {
  try {
    const res = await tmdbFetch("trending/movie/week", { language: "en-US" });
    const data = await res.json();
    const results: TMDBMovieListItem[] = data.results ?? [];
    return results
      .filter((movie) => movie.poster_path)
      .slice(0, 5)
      .map((movie) => ({
        src: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
        title: movie.title,
      }));
  } catch {
    return [];
  }
}

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const posters = await getTrendingPosters();

  return (
    <>
      <div className="auth-gradient-bg" />
      <div className="film-grain" />
      {posters.length > 0 && <FloatingPosters posters={posters} />}
      <Box
        maw={480}
        mx="auto"
        py="xl"
        px="md"
        style={{
          position: "relative",
          zIndex: 2,
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <Center mb="xl">
          <Title order={1} className="auth-title" ta="center">
            CineLinq
          </Title>
        </Center>
        {children}
      </Box>
    </>
  );
}

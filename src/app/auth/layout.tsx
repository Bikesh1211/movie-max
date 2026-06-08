import { tmdbFetch } from "@/lib/tmdb/fetch";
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
    return (data.results ?? [])
      .filter((m: any) => m.poster_path)
      .slice(0, 5)
      .map((m: any) => ({
        src: `https://image.tmdb.org/t/p/w500${m.poster_path}`,
        title: m.title,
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

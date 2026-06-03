import { HomeHero } from "@/components/home/HomeHero";
import { QuickActionBar } from "@/components/home/QuickActionBar";
import { TrendingRow } from "@/components/home/TrendingRow";
import { MovieSurfer } from "@/components/home/MovieSurfer";
import { HomeFeed } from "@/components/feed/HomeFeed";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <QuickActionBar />
      <TrendingRow title="Trending Now" category="trending" />
      <TrendingRow title="Popular Right Now" category="popular" />
      <TrendingRow title="Top Rated" category="top_rated" />
      <TrendingRow title="Action Movies" genre={28} />
      <TrendingRow title="Comedy Movies" genre={35} />
      <MovieSurfer />
      <HomeFeed />
    </>
  );
}

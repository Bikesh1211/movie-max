import { Box } from "@mantine/core";
import { HeroBanner } from "@/components/home/HeroBanner";
import { BecauseYouWatchedRail } from "@/components/home/BecauseYouWatchedRail";
import { ContinueWatchingRail } from "@/components/home/ContinueWatchingRail";
import { CatalogRail } from "@/components/ui/CatalogRail";
import { Top10Rail } from "@/components/ui/Top10Rail";
import { HOME_ROWS, TOP_10_QUERY } from "@/lib/home/rows";

/** The ranked row slots in after the opening rows, not at the very top. */
const TOP_10_AFTER = 2;

export default function HomePage() {
  return (
    <Box component="main" className="cine-full-bleed" pb={40} px="var(--cine-gutter)">
      <Box mx="calc(var(--cine-gutter) * -1)">
        <HeroBanner />
      </Box>

      {/* Above the editorial rows on purpose — resuming beats browsing. */}
      <ContinueWatchingRail noGutter />
      <BecauseYouWatchedRail noGutter />

      {HOME_ROWS.map((row, index) => (
        <Box key={row.id}>
          <CatalogRail
            title={row.title}
            description={row.description}
            query={row.query}
            href={row.href}
            shape={row.shape}
            variant={row.variant}
            eager={index === 0}
            noGutter
          />
          {index === TOP_10_AFTER && (
            <Top10Rail title="Top 10 Movies Today" query={TOP_10_QUERY} noGutter />
          )}
        </Box>
      ))}
    </Box>
  );
}

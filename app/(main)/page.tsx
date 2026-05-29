import { Box } from "@mantine/core";

import { HomeTopBar } from "@/components/home/HomeTopBar";
import { HomeFeedTab } from "@/components/feed/HomeFeedTab";

export default function HomePage() {
  return (
    <Box>
      <HomeTopBar />
      <HomeFeedTab />
    </Box>
  );
}

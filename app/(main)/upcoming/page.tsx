"use client";

import { BrowseCatalog } from "@/components/browse/BrowseCatalog";

export default function UpcomingPage() {
  return (
    <BrowseCatalog
      title="Coming Soon"
      description="Everything heading your way over the next few months."
      query={{ kind: "movie", category: "upcoming" }}
    />
  );
}

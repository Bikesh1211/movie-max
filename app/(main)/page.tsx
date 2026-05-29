"use client";

import { useEffect, useState } from "react";
import { Box } from "@mantine/core";
import { useSearchParams } from "next/navigation";

import { FeedTabs, type FeedTab } from "@/components/feed/FeedTabs";
import { HomeFeedTab } from "@/components/feed/HomeFeedTab";
import { ReelsFeedTab } from "@/components/feed/ReelsFeedTab";

export default function HomePage() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<FeedTab>("home");

  useEffect(() => {
    if (searchParams.get("tab") === "reels") {
      setActiveTab("reels");
    }
  }, [searchParams]);

  return (
    <Box>
      {/* Tabs header — fixed over reels, normal on others */}
      <Box
        style={{
          position: activeTab === "reels" ? "absolute" : "relative",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          background: activeTab === "reels" ? "rgba(0,0,0,0.6)" : "transparent",
          backdropFilter: activeTab === "reels" ? "blur(8px)" : "none",
        }}
      >
        <FeedTabs activeTab={activeTab} onTabChange={setActiveTab} />
      </Box>

      {activeTab === "home" ? <HomeFeedTab /> : <ReelsFeedTab />}
    </Box>
  );
}

"use client";

import { useState } from "react";
import { Box } from "@mantine/core";

import { FeedTabs, type FeedTab } from "@/components/feed/FeedTabs";
import { HomeFeedTab } from "@/components/feed/HomeFeedTab";
import { ReelsFeedTab } from "@/components/feed/ReelsFeedTab";
import { ReviewsFeedTab } from "@/components/feed/ReviewsFeedTab";
import { UpcomingFeedTab } from "@/components/feed/UpcomingFeedTab";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<FeedTab>("home");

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

      {activeTab === "home" ? (
        <HomeFeedTab />
      ) : activeTab === "reels" ? (
        <ReelsFeedTab />
      ) : activeTab === "upcoming" ? (
        <UpcomingFeedTab />
      ) : (
        <ReviewsFeedTab />
      )}
    </Box>
  );
}

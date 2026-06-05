import { Tooltip } from "@mantine/core";
import { BadgeCheck } from "lucide-react";

interface VerifiedBadgeProps {
  type?: "creator" | "critic" | "studio";
}

export function VerifiedBadge({ type = "creator" }: VerifiedBadgeProps) {
  const labels: Record<string, string> = {
    creator: "Verified Creator",
    critic: "Verified Critic",
    studio: "Official Studio",
  };

  return (
    <Tooltip label={labels[type]}>
      <span style={{ display: "inline-flex", verticalAlign: "middle" }}>
        <BadgeCheck
          size={16}
          fill="var(--mantine-color-cineSphereViolet-5)"
          color="white"
        />
      </span>
    </Tooltip>
  );
}

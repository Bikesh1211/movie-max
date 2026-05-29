import { LevelBadge } from "./LevelBadge";

interface XpProgressBarProps {
  level: number;
  title: string;
  totalXp: number;
  nextLevelXp: number;
  currentLevelXp: number;
  progress: number;
  size?: "sm" | "md";
}

export function XpProgressBar({
  level,
  title,
  totalXp,
  nextLevelXp,
  currentLevelXp,
  progress,
  size = "md",
}: XpProgressBarProps) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <LevelBadge level={level} size={size === "sm" ? "sm" : "md"} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <span
            style={{
              fontSize: size === "sm" ? 12 : 14,
              fontWeight: 600,
              color: "#f0f0f5",
            }}
          >
            {title}
          </span>
          <span
            style={{
              fontSize: size === "sm" ? 11 : 13,
              color: "#9090a5",
            }}
          >
            {totalXp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP
          </span>
        </div>
        <div
          style={{
            height: size === "sm" ? 6 : 8,
            borderRadius: 4,
            background: "#1a1a26",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${Math.min(progress, 100)}%`,
              borderRadius: 4,
              background: "linear-gradient(90deg, #7c3aed, #ec4899)",
              transition: "width 0.5s ease",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 2,
          }}
        >
          <span style={{ fontSize: 10, color: "#606075" }}>
            Level {level}
          </span>
          <span style={{ fontSize: 10, color: "#606075" }}>
            Level {level + 1}
          </span>
        </div>
      </div>
    </div>
  );
}

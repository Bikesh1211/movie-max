interface LevelBadgeProps {
  level: number;
  size?: "sm" | "md" | "lg";
}

const sizes = { sm: 28, md: 36, lg: 48 };

export function LevelBadge({ level, size = "md" }: LevelBadgeProps) {
  const dim = sizes[size];
  const fontSize = size === "sm" ? 11 : size === "md" ? 14 : 18;

  return (
    <div
      style={{
        width: dim,
        height: dim,
        borderRadius: "50%",
        background: "linear-gradient(135deg, #7c3aed, #ec4899)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontWeight: 700,
        fontSize,
        lineHeight: 1,
        flexShrink: 0,
      }}
    >
      {level}
    </div>
  );
}

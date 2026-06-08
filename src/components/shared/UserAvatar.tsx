import { Avatar, Group, Text } from "@mantine/core";
import Link from "next/link";

interface UserAvatarProps {
  username: string;
  displayName?: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  showName?: boolean;
  href?: string;
}

export function UserAvatar({
  username,
  displayName,
  avatarUrl,
  size = "sm",
  showName = true,
  href,
}: UserAvatarProps) {
  const content = (
    <Group gap="xs" wrap="nowrap">
      <Avatar
        src={avatarUrl}
        alt={username}
        size={size}
        radius="xl"
        color="cineSphereViolet"
      >
        {username[0].toUpperCase()}
      </Avatar>
      {showName && (
        <div>
          <Text size="sm" fw={500} lineClamp={1}>
            {displayName ?? username}
          </Text>
          <Text size="xs" c="dimmed">
            @{username}
          </Text>
        </div>
      )}
    </Group>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}

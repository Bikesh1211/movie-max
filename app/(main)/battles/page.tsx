"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Box, SegmentedControl, Stack, Text, Title, Loader, Center, Button, Group } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Plus, Swords } from "lucide-react";
import { BattleCard } from "@/components/battles/BattleCard";
import { CreateBattleModal } from "@/components/battles/CreateBattleModal";
import type { BattleSummary } from "@/lib/types";

const TABS = [
  { label: "Trending", value: "trending" },
  { label: "New", value: "new" },
  { label: "Expired", value: "expired" },
  { label: "Following", value: "following" },
];

export default function BattlesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tab = searchParams.get("tab") || "trending";
  const [battles, setBattles] = useState<BattleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, { open, close }] = useDisclosure(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/battles?tab=${tab}&limit=20`)
      .then((r) => r.json())
      .then((json) => setBattles(json.data || []))
      .catch(() => setBattles([]))
      .finally(() => setLoading(false));
  }, [tab]);

  function handleTabChange(value: string) {
    router.replace(`/battles?tab=${value}`);
  }

  return (
    <Box maw={800} mx="auto" py="md" px="md">
      <Group justify="space-between" mb="lg">
        <Group gap="sm">
          <Swords size={28} style={{ color: "var(--mantine-color-cineSphereViolet-5)" }} />
          <Title order={2} style={{ fontFamily: "var(--font-display)" }}>Battles</Title>
        </Group>
        <Button
          variant="gradient"
          gradient={{ from: "#7c3aed", to: "#ec4899", deg: 135 }}
          radius="xl"
          leftSection={<Plus size={16} />}
          onClick={open}
        >
          Create Battle
        </Button>
      </Group>

      <SegmentedControl value={tab} onChange={handleTabChange} data={TABS} fullWidth mb="lg" />

      {loading ? (
        <Center py="xl"><Loader /></Center>
      ) : battles.length === 0 ? (
        <Box ta="center" py="xl">
          <Text c="dimmed" mb="sm">No battles found</Text>
          <Button variant="light" radius="xl" onClick={open}>Create the first one</Button>
        </Box>
      ) : (
        <Stack gap="md">
          {battles.map((battle) => (
            <BattleCard key={battle.id} battle={battle} />
          ))}
        </Stack>
      )}

      <CreateBattleModal opened={showCreate} onClose={close} />
    </Box>
  );
}

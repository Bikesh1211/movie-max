import { Box, Center, Title } from "@mantine/core";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box maw={480} mx="auto" py="xl" px="md">
      <Center mb="xl">
        <Title order={1} style={{ fontFamily: "var(--font-display)", fontSize: 36 }}>
          CineSphere
        </Title>
      </Center>
      {children}
    </Box>
  );
}

import { LoginForm } from "@/features/auth";
import { Stack, Paper, Title, Box, Text, ActionIcon } from "@mantine/core";
import { IconClockUp } from "@tabler/icons-react";

export const LoginPage = () => {
  return (
    <Box
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
      }}
    >
      <Paper
        withBorder
        shadow="md"
        p={{ base: "md", sm: "xl" }}
        radius="md"
        mx="md"
        w={420}
      >
        <Stack align="center" gap="xs" mb="xl">
          <ActionIcon
            w={48}
            h={48}
            radius="md"
            variant="gradient"
            gradient={{ from: "#2563EB", to: "#1E40AF" }}
          >
            <IconClockUp size={24} />
          </ActionIcon>
          <Title order={2} ta="center">
            Kaizen System
          </Title>
          <Text size="sm" color="dimmed" ta="center">
            Введите свои учетные данные для доступа к системе
          </Text>
        </Stack>
        <LoginForm />
      </Paper>
    </Box>
  );
};

import { Box, Text } from "@mantine/core";
import { useUserStore } from "@/entities/user";
import { TestRunnerAuthForm } from "@/features/auth/ui/test-runner-auth-form/test-runner-auth-form";
import { useEffect } from "react";
import { TestRunnerWidget } from "@/widgets/test-runner";

export const TestRunnerPage = () => {
  const isAuth = useUserStore((state) => state.isAuth);
  const setIsAuth = useUserStore((state) => state.setIsAuth);

  useEffect(() => {
    setIsAuth(false);
  }, [setIsAuth]);

  if (isAuth) {
    return (
      <Box
        style={{
          minHeight: "100vh",
          backgroundColor: "var(--mantine-color-gray-0)",
          padding: "0",
        }}
      >
        <TestRunnerWidget />
      </Box>
    );
  }

  return (
    <Box
      style={{
        minHeight: "100vh", // Занимаем всю высоту viewport
        display: "flex",
        flexDirection: "column",
        justifyContent: "center", // Центрируем форму по вертикали
        alignItems: "center", // Центрируем форму по горизонтали
        backgroundColor: "var(--mantine-color-gray-0)", // Легкий серый фон страницы
      }}
    >
      <TestRunnerAuthForm />

      <Text
        c="dimmed"
        size="xs"
        mt="xl"
        style={{ position: "absolute", bottom: "20px" }}
      >
        © 2025 Система управления. Все права защищены.
      </Text>
    </Box>
  );
};

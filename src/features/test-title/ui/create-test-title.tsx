import { Box, Input, Text } from "@mantine/core";
import { useTestTitleStore } from "../model/store";

export const CreateTestTitle = () => {
  const title = useTestTitleStore((state) => state.title);
  const error = useTestTitleStore((state) => state.error); // <-- Используем ошибку
  const setTitle = useTestTitleStore((state) => state.setTitle);

  return (
    <Box
      p="lg"
      bg="#fff"
      style={{
        borderRadius: 8,
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid #E5E7EB",
      }}
    >
      <Text c="#374151" fz="sm" fw={500}>
        Название Теста
      </Text>

      <Input
        mt="8px"
        placeholder="Введите название теста, например: 'Тест по основам 1С'"
        value={title}
        onChange={(event) => setTitle(event.currentTarget.value)}
        error={error} // <-- Отображаем ошибку здесь
      />
    </Box>
  );
};

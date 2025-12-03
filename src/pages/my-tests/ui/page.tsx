import { TestsTableWidget } from "@/widgets/tests-table";
import { Flex, Text, Title } from "@mantine/core";

export const MyTestsPage = () => {
  return (
    <Flex direction="column">
      <Flex direction="column" mb="md">
        <Title fs="30px" fw="bold" order={2}>
          Мои Тесты
        </Title>
        <Text mt="8px" c="#4B5563">
          Просмотрите, отредактируйте или удалите ваши тесты.
        </Text>
      </Flex>
      <TestsTableWidget />
    </Flex>
  );
};


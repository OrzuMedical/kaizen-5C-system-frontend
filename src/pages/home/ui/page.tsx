import { CreateQuestionGroup } from "@/features/question-group";
import { CreateTestTitle } from "@/features/test-title";
import { Flex, Text, Title } from "@mantine/core";

export const HomePage = () => {
  return (
    <Flex direction="column">
      <Flex direction="column" mb="md">
        <Title fs="30px" fw="bold" order={2}>
          Создание Теста
        </Title>
        <Text mt="8px" c="#4B5563">
          Создайте новый тест, добавляйте группы вопросов и настраивайте ответы.
        </Text>
      </Flex>
      <CreateTestTitle />
      <CreateQuestionGroup />
    </Flex>
  );
};

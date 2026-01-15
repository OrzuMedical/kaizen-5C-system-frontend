import {
  Stack,
  Text,
  Button,
  Title,
  Box,
  Divider,
  Group,
  Badge,
  Center,
} from "@mantine/core";
import type { QuestionItem } from "@/entities/test/model/types";
import type { AnswerSubmissionDto } from "@/entities/solution/model/types";

interface QuestionRendererProps {
  question: QuestionItem;
  questionNumber: number;
  onAnswerChange: (submission: AnswerSubmissionDto) => void;
  currentSubmission: AnswerSubmissionDto | undefined;
}

export const QuestionRenderer = ({
  question,
  questionNumber,
  onAnswerChange,
  currentSubmission,
}: QuestionRendererProps) => {
  const selectedId = currentSubmission?.selectedAnswerIds?.[0] ?? null;

  const handleSelect = (id: string) => {
    onAnswerChange({
      questionId: question.id,
      selectedAnswerIds: [id],
      userAnswerText: null,
    });
  };

  return (
    <Box
      bg="white"
      p="xl"
      style={{
        maxWidth: 500,
        margin: "0 auto",
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
      }}
    >
      {/* Header */}
      <Group justify="space-between" mb="md">
        <Title order={3}>Вопрос {questionNumber}</Title>
        <Badge color="blue" size="lg" variant="light">
          {question.points} баллов
        </Badge>
      </Group>

      <Divider mb="lg" />

      {/* Question Text */}
      <Text size="lg" fw={500} mb="xl">
        {question.text}
      </Text>

      {/* Answer Buttons */}
      <Stack>
        {question.answers.slice(0, 2).map((answer) => {
          const isSelected = selectedId === answer.id;
          return (
            <Button
              key={answer.id}
              variant={isSelected ? "filled" : "outline"}
              color={isSelected ? "green" : "gray"}
              radius="md"
              size="lg"
              fullWidth
              onClick={() => handleSelect(answer.id)}
              style={{
                textAlign: "center",
                padding: "1rem",
                fontSize: "1rem",
              }}
            >
              {answer.text}
            </Button>
          );
        })}
      </Stack>

      <Center mt="md">
        <Text size="sm" c="dimmed">
          Выберите один вариант
        </Text>
      </Center>
    </Box>
  );
};

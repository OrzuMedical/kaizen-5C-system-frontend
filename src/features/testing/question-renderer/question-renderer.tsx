import {
  Badge,
  Box,
  Center,
  Checkbox,
  Divider,
  Group,
  Radio,
  Stack,
  Text,
  Textarea,
  Title,
} from "@mantine/core";
import type { QuestionItem } from "@/entities/test/model/types";
import type { AnswerSubmissionDto } from "@/entities/solution/model/types";

interface QuestionRendererProps {
  question: QuestionItem;
  questionNumber: number;
  onAnswerChange: (submission: AnswerSubmissionDto) => void;
  currentSubmission: AnswerSubmissionDto | undefined;
  compact?: boolean;
  showError?: boolean;
}

export const QuestionRenderer = ({
  question,
  questionNumber,
  onAnswerChange,
  currentSubmission,
  compact = false,
  showError = false,
}: QuestionRendererProps) => {
  const selectedIds = currentSubmission?.selectedAnswerIds ?? [];

  const handleSingleSelect = (id: string) => {
    onAnswerChange({
      questionId: question.id,
      selectedAnswerIds: [id],
      userAnswerText: null,
    });
  };

  const handleMultipleSelect = (ids: string[]) => {
    onAnswerChange({
      questionId: question.id,
      selectedAnswerIds: ids,
      userAnswerText: null,
    });
  };

  const handleTextChange = (text: string) => {
    onAnswerChange({
      questionId: question.id,
      selectedAnswerIds: null,
      userAnswerText: text,
    });
  };

  const answerCardStyle = (selected: boolean) => ({
    border: `1px solid var(--mantine-color-${selected ? "blue-5" : "gray-3"})`,
    backgroundColor: selected
      ? "var(--mantine-color-blue-0)"
      : "var(--mantine-color-white)",
    cursor: "pointer",
    transition: "border-color 120ms ease, background-color 120ms ease",
  });

  return (
    <Box
      bg="white"
      p={{ base: "md", sm: compact ? "lg" : "xl" }}
      style={{
        maxWidth: compact ? "none" : 620,
        margin: "0 auto",
        borderRadius: "var(--mantine-radius-md)",
        border: showError
          ? "1px solid var(--mantine-color-red-5)"
          : compact
            ? "1px solid var(--mantine-color-gray-2)"
            : undefined,
        boxShadow: compact ? "none" : "0 4px 12px rgba(0,0,0,0.05)",
      }}
    >
      <Group justify="space-between" mb="md" align="center">
        <Title order={compact ? 4 : 3}>Вопрос {questionNumber}</Title>
        <Badge color="blue" size={compact ? "md" : "lg"} variant="light">
          {question.points} баллов
        </Badge>
      </Group>

      <Divider mb={compact ? "md" : "lg"} />

      <Text size={compact ? "md" : "lg"} fw={600} mb="lg">
        {question.text}
      </Text>

      {question.type === "text" ? (
        <Textarea
          aria-label={`Ответ на вопрос ${questionNumber}`}
          placeholder="Введите ваш ответ"
          value={currentSubmission?.userAnswerText ?? ""}
          onChange={(event) => handleTextChange(event.currentTarget.value)}
          autosize
          minRows={3}
          maxRows={8}
          error={showError ? "Введите ответ" : undefined}
        />
      ) : question.type === "multiple" ? (
        <Checkbox.Group value={selectedIds} onChange={handleMultipleSelect}>
          <Stack gap="sm">
            {question.answers.map((answer) => {
              const selected = selectedIds.includes(answer.id);
              return (
                <Checkbox.Card
                  key={answer.id}
                  value={answer.id}
                  p="md"
                  radius="md"
                  style={answerCardStyle(selected)}
                >
                  <Group wrap="nowrap" align="center">
                    <Checkbox.Indicator />
                    <Text fw={selected ? 600 : 400}>{answer.text}</Text>
                  </Group>
                </Checkbox.Card>
              );
            })}
          </Stack>
        </Checkbox.Group>
      ) : (
        <Radio.Group
          value={selectedIds[0] ?? ""}
          onChange={handleSingleSelect}
        >
          <Stack gap="sm">
            {question.answers.map((answer) => {
              const selected = selectedIds.includes(answer.id);
              return (
                <Radio.Card
                  key={answer.id}
                  value={answer.id}
                  p="md"
                  radius="md"
                  style={answerCardStyle(selected)}
                >
                  <Group wrap="nowrap" align="center">
                    <Radio.Indicator />
                    <Text fw={selected ? 600 : 400}>{answer.text}</Text>
                  </Group>
                </Radio.Card>
              );
            })}
          </Stack>
        </Radio.Group>
      )}

      <Center mt="md">
        <Text size="sm" c={showError ? "red" : "dimmed"}>
          {showError
            ? "Ответьте на этот вопрос"
            : question.type === "multiple"
              ? "Можно выбрать несколько вариантов"
              : question.type === "text"
                ? "Введите ответ в свободной форме"
                : "Выберите один вариант"}
        </Text>
      </Center>
    </Box>
  );
};

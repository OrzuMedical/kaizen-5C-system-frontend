import {
  Stack,
  Text,
  Radio,
  Checkbox,
  Textarea,
  Title,
  Box,
  Divider,
  Group,
  Badge,
} from "@mantine/core";
import type { QuestionItem } from "@/entities/test/model/types"; // Импорт типа вопроса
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
  const currentSelectedIds = currentSubmission?.selectedAnswerIds || [];
  const currentText = currentSubmission?.userAnswerText || "";

  const inputType = question.type;

  const handleSingleChange = (value: string) => {
    onAnswerChange({
      questionId: question.id,
      selectedAnswerIds: [value],
      userAnswerText: null,
    });
  };

  const handleMultipleChange = (values: string[]) => {
    onAnswerChange({
      questionId: question.id,
      selectedAnswerIds: values,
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

  const renderAnswerOptions = () => {
    if (inputType === "single") {
      return (
        <Radio.Group
          value={currentSelectedIds[0] || ""}
          onChange={handleSingleChange}
          name={`q-${question.id}`}
          label="Выберите один вариант:"
        >
          <Stack mt="md">
            {question.answers.map((answer) => (
              <Radio
                key={answer.id}
                value={answer.id}
                label={answer.text}
                size="md"
              />
            ))}
          </Stack>
        </Radio.Group>
      );
    }

    if (inputType === "multiple") {
      return (
        <Checkbox.Group
          value={currentSelectedIds}
          onChange={handleMultipleChange}
          label="Выберите несколько вариантов:"
        >
          <Stack mt="md">
            {question.answers.map((answer) => (
              <Checkbox
                key={answer.id}
                value={answer.id}
                label={answer.text}
                size="md"
              />
            ))}
          </Stack>
        </Checkbox.Group>
      );
    }

    if (inputType === "text") {
      return (
        <Textarea
          label="Ваш ответ:"
          placeholder="Введите ваш ответ здесь..."
          value={currentText}
          onChange={(e) => handleTextChange(e.currentTarget.value)}
          rows={6}
          minRows={4}
        />
      );
    }

    return <Text color="red">Неизвестный тип вопроса: {inputType}</Text>;
  };

  return (
    <Box p="lg" style={{ maxWidth: 800, margin: "0 auto" }}>
      <Group justify="space-between" mb="lg">
        <Title order={2}>Вопрос {questionNumber}</Title>
        <Badge color="blue" size="lg">
          {question.points} Баллов
        </Badge>
      </Group>

      <Divider mb="lg" />

      <Text size="xl" fw={500} mb="xl">
        {question.text}
      </Text>

      <Stack gap="xl">{renderAnswerOptions()}</Stack>
    </Box>
  );
};

import React, { useMemo } from "react";
import { useParams, Navigate, useNavigate } from "react-router-dom";
import {
  Box,
  Title,
  Text,
  Loader,
  Center,
  Paper,
  Group,
  Button,
  Flex,
  Stack,
} from "@mantine/core";
import { IconCheck, IconX } from "@tabler/icons-react";

import { useGetSolutionById } from "@/features/solution/hooks/use-testing";
import { APP_PATHS } from "@/shared/constants/app-paths";
import { useMediaQuery } from "@mantine/hooks";

interface FullSolutionResult {
  id: number;
  user: { firstName: string; login: string };
  test: { title: string };
  score: number;
  totalPointsPossible: number;
  completedAt: string;
  departmentName: string | null;
  answers: Array<{
    isCorrect: boolean;
    pointsEarned: number;
    question: {
      text: string;
      points: number;
      answers: Array<{ id: string; text: string; isCorrect: boolean }>;
      group: { name: string };
    };
    userAnswerText: string | null;
    selectedAnswerIds: string[] | null;
  }>;
}

type AnswerItem = FullSolutionResult["answers"][0];

const getCorrectAnswerDisplay = (answerItem: AnswerItem): string => {
  const answers = answerItem.question.answers || [];
  const correct = answers.filter((a) => a.isCorrect).map((a) => a.text);
  return correct.length ? correct.join(" / ") : "—";
};

const getUserAnswerDisplay = (answerItem: AnswerItem): string => {
  if (answerItem.userAnswerText) return answerItem.userAnswerText;

  if (answerItem.selectedAnswerIds?.length) {
    return answerItem.selectedAnswerIds
      .map(
        (id) =>
          answerItem.question.answers.find((a) => a.id === id)?.text ??
          "Неизвестный ответ",
      )
      .join(", ");
  }

  return "Нет ответа";
};

interface QuestionResultProps {
  answer: AnswerItem;
  questionNumber: number;
}

const QuestionResultItem: React.FC<QuestionResultProps> = ({
  answer,
  questionNumber,
}) => {
  const isCorrect = answer.isCorrect;
  const StatusIcon = isCorrect ? IconCheck : IconX;

  return (
    <Paper
      p="md"
      mt="md"
      withBorder
      style={{ breakInside: "avoid", width: "100%" }}
    >
      <Group justify="space-between" align="flex-start">
        <Box style={{ flex: 1, minWidth: 0 }}>
          <Text fw={700} size="sm">
            Вопрос {questionNumber}: {answer.question.text}
          </Text>

          <Text size="xs" mt="xs">
            Ответ пользователя:{" "}
            <b
              style={{
                color: isCorrect ? "green" : "red",
              }}
            >
              {getUserAnswerDisplay(answer)}
            </b>
          </Text>

          <Text size="xs">
            Правильный ответ: <b>{getCorrectAnswerDisplay(answer)}</b>
          </Text>

          <Text size="xs" c="dimmed">
            Баллы: {answer.pointsEarned} / {answer.question.points}
          </Text>
        </Box>

        <StatusIcon
          style={{
            width: 24,
            height: 24,
            color: isCorrect ? "green" : "red",
            flexShrink: 0,
          }}
        />
      </Group>
    </Paper>
  );
};

export const SolutionResultWidget = () => {
  const navigate = useNavigate();
  const { solutionId } = useParams<{ solutionId: string }>();
  const isMobile = useMediaQuery("(max-width: 768px)");

  const id = Number(solutionId);

  if (!id) return <Navigate to={APP_PATHS.HOME} replace />;

  const {
    data: solution,
    isLoading,
    isError,
  } = useGetSolutionById(id) as {
    data: FullSolutionResult;
    isLoading: boolean;
    isError: boolean;
  };

  const groupedAnswers = useMemo(() => {
    if (!solution) return new Map<string, AnswerItem[]>();

    return solution.answers.reduce((map, a) => {
      const group = a.question.group?.name || "Без группы";
      if (!map.has(group)) map.set(group, []);
      map.get(group)!.push(a);
      return map;
    }, new Map<string, AnswerItem[]>());
  }, [solution]);

  if (isLoading) {
    return (
      <Center h="80vh">
        <Loader />
        <Text ml="md">Загрузка...</Text>
      </Center>
    );
  }

  if (isError || !solution) {
    return (
      <Center h="80vh">
        <Text c="red">Ошибка загрузки результата</Text>
      </Center>
    );
  }

  const { score, totalPointsPossible } = solution;
  const averageScore5 =
    totalPointsPossible > 0
      ? Number(((score / totalPointsPossible) * 5).toFixed(2))
      : 0;

  const correctCount = solution.answers.filter((a) => a.isCorrect).length;
  console.log(solution);

  return (
    <Box p="md" style={{ maxWidth: 700, margin: "0 auto" }}>
      <Title order={1} size="h4">
        Результаты: {solution.user.firstName || solution.user.login}
      </Title>

      <Text c="dimmed" mb="md">
        Тест: {solution.test.title}
      </Text>

      {/* Stats */}
      <Flex mb="md" justify="center" direction={isMobile ? "column" : "row"}>
        <Paper miw="200px" p="sm" withBorder>
          <Text size="xs" c="dimmed">
            Средний балл
          </Text>
          <Text size="lg" fw={700}>
            {averageScore5} / 5
          </Text>
        </Paper>

        <Paper miw="170px" p="sm" withBorder>
          <Text size="xs" c="dimmed">
            Правильных ответов
          </Text>
          <Text size="lg" fw={700}>
            {correctCount} / {solution.answers.length}
          </Text>
        </Paper>

        <Paper p="sm" withBorder>
          <Text size="xs" c="dimmed">
            Дата
          </Text>
          <Text size="lg" fw={700}>
            {new Date(solution.completedAt).toLocaleDateString("ru-RU")}{" "}
            {new Date(solution.completedAt).toLocaleTimeString("ru-RU")}
          </Text>
        </Paper>

        <Paper p="sm" withBorder>
          <Text size="xs" c="dimmed">
            Отделение
          </Text>
          <Text size="lg" fw={700}>
            {solution.departmentName || "—"}
          </Text>
        </Paper>
      </Flex>

      {/* Questions */}
      {[...groupedAnswers.entries()].map(([group, answers]) => (
        <Box key={group} mt="md">
          <Title order={3} size="h5">
            Группа: {group}
          </Title>
          <Stack mt="sm">
            {answers.map((a, i) => (
              <QuestionResultItem key={i} answer={a} questionNumber={i + 1} />
            ))}
          </Stack>
        </Box>
      ))}

      <Stack mt="md">
        <Button fullWidth variant="outline" onClick={() => navigate(-1)}>
          Назад
        </Button>
        <Button fullWidth onClick={() => window.print()}>
          Экспорт PDF
        </Button>
      </Stack>
    </Box>
  );
};

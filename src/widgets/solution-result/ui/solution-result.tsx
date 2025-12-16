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
  rem,
} from "@mantine/core";
import { IconCheck, IconX } from "@tabler/icons-react";

import { useGetSolutionById } from "@/features/solution/hooks/use-testing";
import { APP_PATHS } from "@/shared/constants/app-paths";

/* ===================== TYPES ===================== */

interface FullSolutionResult {
  id: number;
  user: { firstName: string; login: string };
  test: { title: string };
  score: number;
  totalPointsPossible: number;
  completedAt: string;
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

/* ===================== HELPERS ===================== */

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
          "Неизвестный ответ"
      )
      .join(", ");
  }

  return "Нет ответа";
};

/* ===================== QUESTION ITEM ===================== */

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
    <Paper p="md" mt="md" withBorder style={{ breakInside: "avoid" }}>
      <Group justify="space-between" align="flex-start">
        <Box style={{ flex: 1 }}>
          <Text fw={700}>
            Вопрос {questionNumber}: {answer.question.text}
          </Text>

          <Text size="sm" mt="xs">
            Ответ пользователя:
            <b
              style={{
                marginLeft: 4,
                color: `var(--mantine-color-${isCorrect ? "green" : "red"}-6)`,
              }}
            >
              {getUserAnswerDisplay(answer)}
            </b>
          </Text>

          <Text size="sm">
            Правильный ответ:
            <b style={{ marginLeft: 4 }}>{getCorrectAnswerDisplay(answer)}</b>
          </Text>

          <Text size="sm" c="dimmed">
            Баллы: {answer.pointsEarned} / {answer.question.points}
          </Text>
        </Box>

        <StatusIcon
          style={{
            width: rem(24),
            height: rem(24),
            color: `var(--mantine-color-${isCorrect ? "green" : "red"}-6)`,
          }}
        />
      </Group>
    </Paper>
  );
};

/* ===================== MAIN COMPONENT ===================== */

export const SolutionResultWidget = () => {
  const navigate = useNavigate();
  const { solutionId } = useParams<{ solutionId: string }>();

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

  /* ===================== CALCULATIONS ===================== */

  const { score, totalPointsPossible } = solution;

  const averageScore5 =
    totalPointsPossible > 0
      ? Number(((score / totalPointsPossible) * 5).toFixed(1))
      : 0;

  const correctCount = solution.answers.filter((a) => a.isCorrect).length;

  /* ===================== RENDER ===================== */

  return (
    <Box p="xl" style={{ maxWidth: 900, margin: "0 auto" }}>
      <Title order={1}>
        Результаты: {solution.user.firstName || solution.user.login}
      </Title>

      <Text c="dimmed" mb="lg">
        Тест: {solution.test.title}
      </Text>

      <Group grow mb="xl">
        <Paper p="md" withBorder>
          <Text c="dimmed">Средний балл</Text>
          <Text size="xl" fw={900}>
            {averageScore5} / 5
          </Text>
        </Paper>

        <Paper p="md" withBorder>
          <Text c="dimmed">Правильных ответов</Text>
          <Text size="xl" fw={900}>
            {correctCount} / {solution.answers.length}
          </Text>
        </Paper>

        <Paper p="md" withBorder>
          <Text c="dimmed">Дата</Text>
          <Text size="xl" fw={900}>
            {new Date(solution.completedAt).toLocaleDateString("ru-RU")}
            {" "}
            {new Date(solution.completedAt).toLocaleTimeString("ru-RU")}
          </Text>
        </Paper>
      </Group>

      {[...groupedAnswers.entries()].map(([group, answers]) => (
        <Box key={group} mt="xl">
          <Title order={3}>Группа: {group}</Title>
          {answers.map((a, i) => (
            <QuestionResultItem key={i} answer={a} questionNumber={i + 1} />
          ))}
        </Box>
      ))}

      <Flex gap="md" mt="xl">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Назад
        </Button>
        <Button onClick={() => window.print()}>Экспорт PDF</Button>
      </Flex>
    </Box>
  );
};

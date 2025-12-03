import React, { useMemo } from "react";
import { useParams, Navigate, useNavigate } from "react-router-dom"; // ⭐️ Добавлено: useNavigate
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

// --- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ---

const getCorrectAnswerDisplay = (answerItem: AnswerItem): string => {
  const question = answerItem.question;

  if (!question.answers || question.answers.length === 0) {
    return "—";
  }

  const correctAnswers = question.answers
    .filter((a) => a.isCorrect)
    .map((a) => a.text);

  return correctAnswers.join(" / ") || "Нет правильного варианта";
};

const getUserAnswerDisplay = (answerItem: AnswerItem): string => {
  if (answerItem.userAnswerText) {
    return answerItem.userAnswerText;
  }

  if (answerItem.selectedAnswerIds && answerItem.selectedAnswerIds.length > 0) {
    const questionAnswers = answerItem.question.answers || [];

    const selectedTexts = answerItem.selectedAnswerIds.map((selectedId) => {
      const foundAnswer = questionAnswers.find((a) => a.id === selectedId);
      return foundAnswer ? foundAnswer.text : "Неизвестный ответ";
    });

    return selectedTexts.join(", ");
  }

  return "Нет ответа";
};

// --- КОМПОНЕНТ РЕНДЕРИНГА ВОПРОСА ---

interface QuestionResultProps {
  answer: AnswerItem;
  questionNumber: number;
}

const QuestionResultItem: React.FC<QuestionResultProps> = ({
  answer,
  questionNumber,
}) => {
  const isCorrect = answer.isCorrect;
  const statusColor = isCorrect ? "green" : "red";
  const StatusIcon = isCorrect ? IconCheck : IconX;

  const userResponseText = getUserAnswerDisplay(answer);
  const correctAnswerText = getCorrectAnswerDisplay(answer);

  return (
    <Paper p="md" mt="md" withBorder style={{ breakInside: "avoid" }}>
      {" "}
      {/* breakInside: avoid для PDF */}
      <Group justify="space-between" align="flex-start">
        <Box style={{ flex: 1 }}>
          <Text fw={700} size="md">
            Вопрос {questionNumber}: {answer.question.text}
          </Text>

          <Text c="dimmed" size="sm" mt="xs">
            Ответ пользователя:
            <span
              style={{
                fontWeight: 600,
                marginLeft: "4px",
                color: `var(--mantine-color-${isCorrect ? "green" : "red"}-6)`,
              }}
            >
              {userResponseText}
            </span>
          </Text>

          <Text size="sm" mt={rem(2)}>
            Правильный ответ:
            <span style={{ fontWeight: 600, marginLeft: "4px" }}>
              {correctAnswerText}
            </span>
          </Text>

          <Text size="sm" c="dimmed" mt={rem(5)}>
            Баллы: {answer.pointsEarned} из {answer.question.points}
          </Text>
        </Box>

        <StatusIcon
          style={{
            width: rem(24),
            height: rem(24),
            color: `var(--mantine-color-${statusColor}-6)`,
            flexShrink: 0,
          }}
        />
      </Group>
    </Paper>
  );
};

// --- ОСНОВНОЙ ВИДЖЕТ ---

export const SolutionResultWidget = () => {
  const navigate = useNavigate(); // ⭐️ Хук для навигации
  const { solutionId: solutionIdParam } = useParams<{ solutionId: string }>();
  const solutionId = solutionIdParam ? parseInt(solutionIdParam, 10) : NaN;

  if (isNaN(solutionId) || solutionId <= 0) {
    return <Navigate to={APP_PATHS.HOME} replace />;
  }

  const {
    data: solution,
    isLoading,
    isError,
  } = useGetSolutionById(solutionId) as {
    data: FullSolutionResult;
    isLoading: boolean;
    isError: boolean;
    error: any;
  };

  const groupedAnswers = useMemo(() => {
    if (!solution || !solution.answers) return new Map<string, AnswerItem[]>();

    return solution.answers.reduce((map, answer) => {
      const groupName = answer.question.group?.name || "Без группы";
      if (!map.has(groupName)) {
        map.set(groupName, []);
      }
      map.get(groupName)!.push(answer);
      return map;
    }, new Map<string, AnswerItem[]>());
  }, [solution]);

  // --- ОБРАБОТЧИКИ ДЕЙСТВИЙ ---

  const handleBack = () => {
    // Возвращаемся на предыдущую страницу или в список "Мои тесты"
    navigate(-1);
    // Если хотите жестко в список: navigate(APP_PATHS.MY_TESTS);
  };

  const handleExport = () => {
    // Вызов системного окна печати (позволяет сохранить как PDF)
    window.print();
  };

  // ----------------------------

  if (isLoading) {
    return (
      <Center style={{ height: "80vh" }}>
        <Loader size="lg" />
        <Text ml="md">Загрузка результатов...</Text>
      </Center>
    );
  }
  if (isError || !solution || !solution.test || !solution.user) {
    return (
      <Center style={{ height: "80vh" }}>
        <Text color="red">Ошибка: Результат не найден или нет доступа.</Text>
      </Center>
    );
  }

  const totalPossible = solution.totalPointsPossible;
  const score = solution.score;
  const correctCount = solution.answers.filter((a) => a.isCorrect).length;
  const totalQuestions = solution.answers.length;
  const scorePercent =
    totalPossible > 0 ? Math.round((score / totalPossible) * 100) : 0;

  return (
    <Box p="xl" style={{ maxWidth: 900, margin: "0 auto" }}>
      {/* ⭐️ Стили для скрытия элементов при печати */}
      <style>{`
                @media print {
                    .no-print { display: none !important; }
                    body { -webkit-print-color-adjust: exact; }
                }
            `}</style>

      <Title order={1} fw={700} mb="xs">
        Результаты: {solution.user.firstName || solution.user.login}
      </Title>
      <Text c="dimmed" size="lg" mb="xl">
        Тест: {solution.test.title}
      </Text>

      <Group grow mb="xl">
        <Paper shadow="xs" p="md" withBorder>
          <Text fw={700} c="dimmed">
            Результат
          </Text>
          <Text
            size="xl"
            fw={900}
            mt="xs"
            c={scorePercent >= 70 ? "green" : "orange"}
          >
            {scorePercent}%
          </Text>
        </Paper>
        <Paper shadow="xs" p="md" withBorder>
          <Text fw={700} c="dimmed">
            Правильных Ответов
          </Text>
          <Text size="xl" fw={900} mt="xs">
            {correctCount} / {totalQuestions}
          </Text>
        </Paper>
        <Paper shadow="xs" p="md" withBorder>
          <Text fw={700} c="dimmed">
            Дата Прохождения
          </Text>
          <Text size="xl" fw={900} mt="xs">
            {solution.completedAt
              ? new Date(solution.completedAt).toLocaleDateString("ru-RU")
              : "—"}
          </Text>
        </Paper>
      </Group>

      {[...groupedAnswers.entries()].map(
        ([groupName, answers], groupIndex: number) => (
          <Box key={groupIndex} mt="xl" style={{ pageBreakInside: "avoid" }}>
            <Title order={3} fw={700} mb="md">
              Группа: {groupName}
            </Title>
            {answers.map((answer, index: number) => (
              <QuestionResultItem
                key={answer.question.text + index}
                answer={answer}
                questionNumber={index + 1}
              />
            ))}
          </Box>
        )
      )}

      {/* --- КНОПКИ (Скрыты при печати классом "no-print") --- */}
      <Flex
        justify="flex-start"
        gap="md"
        mt="xl"
        pt="md"
        className="no-print"
        style={{ borderTop: "1px solid var(--mantine-color-gray-3)" }}
      >
        <Button
          variant="outline"
          onClick={handleBack} // ⭐️ Навигация назад
        >
          Вернуться к списку
        </Button>
        <Button
          variant="filled"
          onClick={handleExport} // ⭐️ Печать/PDF
        >
          Экспорт результатов
        </Button>
      </Flex>
    </Box>
  );
};

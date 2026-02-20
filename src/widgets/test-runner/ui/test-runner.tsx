import { useState, useMemo, useCallback } from "react";
import { useParams, Navigate, useNavigate } from "react-router-dom";
import {
  Button,
  Flex,
  Box,
  Text,
  Title,
  Progress,
  Group,
  Loader,
  Center,
  Container,
  Paper,
  ThemeIcon,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import {
  IconArrowRight,
  IconCheck,
  IconPlayerPlay,
  IconBrain,
} from "@tabler/icons-react";

import {
  useStartAttempt,
  useSubmitAnswers,
} from "@/features/solution/hooks/use-testing";
import { useFetchTestById } from "@/features/tests/lib/hooks";
import { useUserStore } from "@/entities/user";

import type {
  AnswerSubmissionDto,
  SubmitSolutionPayload,
} from "@/entities/solution/model/types";
import { QuestionRenderer } from "@/features/testing/question-renderer/question-renderer";
import { APP_PATHS } from "@/shared/constants/app-paths";
import type { TestFullDetails } from "@/entities/test/model/types";

export const TestRunnerWidget = () => {
  const { id: testIdParam } = useParams<{ id: string }>();
  const testId = testIdParam ? parseInt(testIdParam, 10) : NaN;
  const departmentName = useUserStore((state) => state.departmentName);
  const navigate = useNavigate();

  if (isNaN(testId) || testId <= 0 || !departmentName) {
    return <Navigate to={APP_PATHS.HOME} replace />;
  }

  const [solutionId, setSolutionId] = useState<number | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswersMap, setUserAnswersMap] = useState<
    Map<string, AnswerSubmissionDto>
  >(new Map());

  const startAttemptMutation = useStartAttempt();
  const submitMutation = useSubmitAnswers(solutionId || 0);

  const {
    data: rawData,
    isLoading: isLoadingStructure,
    isError: isErrorStructure,
  } = useFetchTestById(testId);

  const testStructure: TestFullDetails | null = useMemo(() => {
    if (!rawData) return null;
    return Array.isArray(rawData) ? rawData[0] : rawData;
  }, [rawData]);

  const allQuestions = useMemo(() => {
    if (!testStructure || !testStructure.groups) return [];
    return testStructure.groups.flatMap((group) => group.questions || []);
  }, [testStructure]);

  const totalQuestions = allQuestions.length;
  const testTitle = testStructure?.title || "Загрузка...";
  const currentQuestion = allQuestions[currentQuestionIndex];
  const currentSubmissionState = currentQuestion
    ? userAnswersMap.get(currentQuestion.id)
    : undefined;

  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isAnswered =
    !!currentSubmissionState &&
    (!!currentSubmissionState.selectedAnswerIds ||
      !!currentSubmissionState.userAnswerText);

  // Прогресс бар
  const progressPercent = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  const handleAnswerChange = useCallback((submission: AnswerSubmissionDto) => {
    setUserAnswersMap((prevMap) => {
      const newMap = new Map(prevMap);
      newMap.set(submission.questionId, submission);
      return newMap;
    });
  }, []);

  const handleStartTest = () => {
    if (!testStructure) {
      notifications.show({
        title: "Ошибка",
        message: "Структура теста не загружена.",
        color: "red",
      });
      return;
    }

    startAttemptMutation.mutate(testId, {
      onSuccess: (solution) => {
        setSolutionId(solution.id);
        notifications.show({
          title: "Тестирование начато",
          message: "Удачи!",
          color: "blue",
        });
      },
      onError: () =>
        notifications.show({
          title: "Ошибка",
          message: "Не удалось начать сессию. Проверьте права.",
          color: "red",
        }),
    });
  };

  const handleFinishTest = () => {
    if (!solutionId) return;

    const answersArray: AnswerSubmissionDto[] = Array.from(
      userAnswersMap.values()
    );

    const payload: SubmitSolutionPayload = {
      departmentName: departmentName,
      answers: answersArray,
    };

    submitMutation.mutate(payload, {
      onSuccess: (solution) => {
        notifications.show({
          title: "Тест завершен!",
          message: `Результат сохранен. Баллы: ${solution.score}`,
          icon: <IconCheck size={16} />,
          color: "green",
        });
        navigate(`/solutions/${solution.id}/result`);
      },
      onError: () =>
        notifications.show({
          title: "Ошибка",
          message: "Не удалось отправить ответы.",
          color: "red",
        }),
    });
  };

  const handleNext = () => {
    if (!currentQuestion) return;

    if (!isAnswered) {
      notifications.show({
        title: "Внимание",
        message: "Пожалуйста, выберите ответ перед переходом.",
        color: "orange",
      });
      return;
    }

    if (isLastQuestion) {
      handleFinishTest();
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  // Экраны загрузки и ошибок
  if (isLoadingStructure || startAttemptMutation.isPending) {
    return (
      <Center style={{ height: "100vh", backgroundColor: "var(--mantine-color-gray-0)" }}>
        <Flex direction="column" align="center" gap="md">
          <Loader size="lg" type="dots" color="blue" />
          <Text c="dimmed">
            {isLoadingStructure ? "Загрузка структуры теста..." : "Создание сессии..."}
          </Text>
        </Flex>
      </Center>
    );
  }

  if (isErrorStructure || totalQuestions === 0) {
    return (
      <Center style={{ height: "100vh", backgroundColor: "var(--mantine-color-gray-0)" }}>
        <Paper p="xl" radius="md" shadow="sm" withBorder>
          <Text c="red" fw={500}>
            Ошибка: Тест не найден или не содержит вопросов.
          </Text>
          <Button mt="md" variant="light" onClick={() => navigate(APP_PATHS.HOME)}>
            Вернуться на главную
          </Button>
        </Paper>
      </Center>
    );
  }

  // Экран приветствия (до начала теста)
  if (!solutionId) {
    return (
      <Center style={{ height: "100vh", backgroundColor: "var(--mantine-color-gray-0)" }} p="md">
        <Container size="sm" w="100%">
          <Paper shadow="md" radius="lg" p="xl" withBorder>
            <Flex direction="column" align="center" ta="center">
              <ThemeIcon size={80} radius="100%" color="blue" variant="light" mb="lg">
                <IconBrain size={40} />
              </ThemeIcon>

              <Title order={2} mb="xs">
                {testTitle}
              </Title>
              
              <Text c="dimmed" size="md" mb="xl">
                Вы готовы начать тестирование? <br />
                Всего вопросов в тесте: <b>{totalQuestions}</b>.
              </Text>

              <Button
                size="lg"
                radius="md"
                onClick={handleStartTest}
                rightSection={<IconPlayerPlay size={20} />}
                fullWidth
              >
                Начать попытку
              </Button>
            </Flex>
          </Paper>
        </Container>
      </Center>
    );
  }

  // Главный экран прохождения теста
  return (
    <Flex direction="column" h="100vh" bg="gray.0">
      {/* Шапка (Header) */}
      <Box bg="white" style={{ borderBottom: "1px solid var(--mantine-color-gray-3)" }}>
        <Container size="md" py="md">
          <Group justify="space-between" mb="sm">
            <Title order={4} style={{ flex: 1 }} lineClamp={1}>
              {testTitle}
            </Title>
            <Text size="sm" fw={600} c="blue">
              Вопрос {currentQuestionIndex + 1} / {totalQuestions}
            </Text>
          </Group>

          <Progress
            value={progressPercent}
            size="sm"
            radius="xl"
            color="blue"
            striped
            animated={!isLastQuestion}
          />
        </Container>
      </Box>

      {/* Основной контент (Вопросы) */}
      <Box style={{ flex: 1, overflowY: "auto" }} py={{ base: "md", sm: "xl" }} px="md">
        <Container size="md">
          <Paper shadow="sm" radius="md" p={{ base: "md", sm: "xl" }} withBorder>
            <QuestionRenderer
              question={currentQuestion!}
              questionNumber={currentQuestionIndex + 1}
              onAnswerChange={handleAnswerChange}
              currentSubmission={currentSubmissionState}
            />
          </Paper>
        </Container>
      </Box>

      {/* Подвал (Footer) */}
      <Box bg="white" style={{ borderTop: "1px solid var(--mantine-color-gray-3)" }}>
        <Container size="md" py="md">
          <Group justify="space-between" align="center">
            <Text size="sm" c="dimmed" display={{ base: "none", sm: "block" }}>
              Ответ обязателен для перехода дальше
            </Text>

            <Button
              size="md"
              color={isLastQuestion ? "green" : "blue"}
              rightSection={isLastQuestion ? <IconCheck size={20} /> : <IconArrowRight size={20} />}
              onClick={handleNext}
              loading={submitMutation.isPending}
              style={{ flex: 1, maxWidth: "400px", marginLeft: "auto" }}
            >
              {isLastQuestion ? "Завершить тест" : "Следующий вопрос"}
            </Button>
          </Group>
        </Container>
      </Box>
    </Flex>
  );
};
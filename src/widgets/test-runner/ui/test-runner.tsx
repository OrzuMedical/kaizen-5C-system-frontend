import { useCallback, useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import {
  Badge,
  Box,
  Button,
  Center,
  Container,
  Flex,
  Group,
  Loader,
  Paper,
  Progress,
  Radio,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import {
  IconArrowRight,
  IconBrain,
  IconCheck,
  IconListDetails,
  IconPlayerPlay,
} from "@tabler/icons-react";

import {
  useStartAttempt,
  useSubmitAnswers,
} from "@/features/solution/hooks/use-testing";
import { useFetchTestForAttemptById } from "@/features/tests/lib/hooks";
import { useUserStore } from "@/entities/user";
import type {
  AnswerSubmissionDto,
  SubmitSolutionPayload,
} from "@/entities/solution/model/types";
import { QuestionRenderer } from "@/features/testing/question-renderer/question-renderer";
import { APP_PATHS } from "@/shared/constants/app-paths";
import type { TestFullDetails } from "@/entities/test/model/types";

type RunnerMode = "classic" | "all-at-once";

const isSubmissionAnswered = (
  submission: AnswerSubmissionDto | undefined
): boolean =>
  Boolean(
    (submission?.selectedAnswerIds?.length ?? 0) > 0 ||
      submission?.userAnswerText?.trim()
  );

export const TestRunnerWidget = () => {
  const { id: testIdParam } = useParams<{ id: string }>();
  const testId = testIdParam ? parseInt(testIdParam, 10) : NaN;
  const departmentName = useUserStore((state) => state.departmentName);
  const navigate = useNavigate();

  const [runnerMode, setRunnerMode] = useState<RunnerMode | null>(null);
  const [solutionId, setSolutionId] = useState<number | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [userAnswersMap, setUserAnswersMap] = useState<
    Map<string, AnswerSubmissionDto>
  >(new Map());

  const startAttemptMutation = useStartAttempt();
  const submitMutation = useSubmitAnswers(solutionId || 0);

  const {
    data: rawData,
    isLoading: isLoadingStructure,
    isError: isErrorStructure,
  } = useFetchTestForAttemptById(testId);

  const testStructure: TestFullDetails | null = useMemo(() => {
    if (!rawData) return null;
    return Array.isArray(rawData) ? rawData[0] : rawData;
  }, [rawData]);

  const allQuestions = useMemo(() => {
    if (!testStructure?.groups) return [];
    return testStructure.groups.flatMap((group) => group.questions || []);
  }, [testStructure]);

  const questionNumberById = useMemo(
    () =>
      new Map(
        allQuestions.map((question, index) => [question.id, index + 1])
      ),
    [allQuestions]
  );

  const totalQuestions = allQuestions.length;
  const answeredCount = allQuestions.filter((question) =>
    isSubmissionAnswered(userAnswersMap.get(question.id))
  ).length;
  const completionPercent = totalQuestions
    ? (answeredCount / totalQuestions) * 100
    : 0;
  const testTitle = testStructure?.title || "Загрузка...";
  const currentQuestion = allQuestions[currentQuestionIndex];
  const currentSubmissionState = currentQuestion
    ? userAnswersMap.get(currentQuestion.id)
    : undefined;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isAnswered = isSubmissionAnswered(currentSubmissionState);
  const classicProgressPercent = totalQuestions
    ? ((currentQuestionIndex + 1) / totalQuestions) * 100
    : 0;

  const handleAnswerChange = useCallback((submission: AnswerSubmissionDto) => {
    setUserAnswersMap((previousAnswers) => {
      const nextAnswers = new Map(previousAnswers);
      nextAnswers.set(submission.questionId, submission);
      return nextAnswers;
    });
  }, []);

  if (isNaN(testId) || testId <= 0 || !departmentName) {
    return <Navigate to={APP_PATHS.HOME} replace />;
  }

  const handleStartTest = () => {
    if (!testStructure || !runnerMode) {
      notifications.show({
        title: "Выберите режим",
        message: "Выберите удобный способ прохождения теста.",
        color: "orange",
      });
      return;
    }

    startAttemptMutation.mutate(testId, {
      onSuccess: (solution) => {
        setSolutionId(solution.id);
        notifications.show({
          title: "Тестирование начато",
          message:
            runnerMode === "classic"
              ? "Вопросы будут показаны по одному."
              : "Все вопросы доступны на одной странице.",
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

    const firstUnansweredQuestion = allQuestions.find(
      (question) => !isSubmissionAnswered(userAnswersMap.get(question.id))
    );

    if (firstUnansweredQuestion) {
      setShowValidationErrors(true);
      notifications.show({
        title: "Есть вопросы без ответа",
        message: `Ответьте ещё на ${totalQuestions - answeredCount} вопрос(а).`,
        color: "orange",
      });
      window.setTimeout(() => {
        document
          .getElementById(`test-question-${firstUnansweredQuestion.id}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return;
    }

    const payload: SubmitSolutionPayload = {
      answers: Array.from(userAnswersMap.values()),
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
      setCurrentQuestionIndex((previousIndex) => previousIndex + 1);
    }
  };

  if (isLoadingStructure || startAttemptMutation.isPending) {
    return (
      <Center mih="100vh" bg="gray.0">
        <Flex direction="column" align="center" gap="md">
          <Loader size="lg" type="dots" color="blue" />
          <Text c="dimmed">
            {isLoadingStructure
              ? "Загрузка структуры теста..."
              : "Создание сессии..."}
          </Text>
        </Flex>
      </Center>
    );
  }

  if (isErrorStructure || totalQuestions === 0) {
    return (
      <Center mih="100vh" bg="gray.0" p="md">
        <Paper p="xl" radius="md" shadow="sm" withBorder>
          <Text c="red" fw={500}>
            Ошибка: тест не найден, недоступен для отделения или не содержит
            вопросов.
          </Text>
          <Button
            mt="md"
            variant="light"
            onClick={() => navigate(APP_PATHS.HOME)}
          >
            Вернуться на главную
          </Button>
        </Paper>
      </Center>
    );
  }

  if (!solutionId) {
    return (
      <Center mih="100vh" bg="gray.0" p="md">
        <Container size="md" w="100%">
          <Paper shadow="md" radius="lg" p={{ base: "lg", sm: "xl" }} withBorder>
            <Stack align="center" gap="lg">
              <ThemeIcon size={72} radius="100%" color="blue" variant="light">
                <IconBrain size={36} />
              </ThemeIcon>

              <Box ta="center">
                <Title order={2}>{testTitle}</Title>
                <Text c="dimmed" mt="xs">
                  {totalQuestions} вопрос(а). Выберите удобный режим прохождения.
                </Text>
              </Box>

              <Radio.Group
                value={runnerMode ?? ""}
                onChange={(value) => setRunnerMode(value as RunnerMode)}
                w="100%"
                aria-label="Режим прохождения теста"
              >
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                  <Radio.Card
                    value="classic"
                    p="lg"
                    radius="md"
                    style={{
                      cursor: "pointer",
                      border: `1px solid var(--mantine-color-${runnerMode === "classic" ? "blue-5" : "gray-3"})`,
                      background:
                        runnerMode === "classic"
                          ? "var(--mantine-color-blue-0)"
                          : "white",
                    }}
                  >
                    <Stack gap="md">
                      <Group justify="space-between" wrap="nowrap">
                        <ThemeIcon variant="light" size="lg">
                          <IconArrowRight size={22} />
                        </ThemeIcon>
                        <Radio.Indicator />
                      </Group>
                      <Box>
                        <Text fw={700} size="lg">
                          Обычный режим
                        </Text>
                        <Text size="sm" c="dimmed" mt={4}>
                          По одному вопросу с переходом кнопкой «Далее».
                        </Text>
                      </Box>
                    </Stack>
                  </Radio.Card>

                  <Radio.Card
                    value="all-at-once"
                    p="lg"
                    radius="md"
                    style={{
                      cursor: "pointer",
                      border: `1px solid var(--mantine-color-${runnerMode === "all-at-once" ? "teal-5" : "gray-3"})`,
                      background:
                        runnerMode === "all-at-once"
                          ? "var(--mantine-color-teal-0)"
                          : "white",
                    }}
                  >
                    <Stack gap="md">
                      <Group justify="space-between" wrap="nowrap">
                        <ThemeIcon variant="light" color="teal" size="lg">
                          <IconListDetails size={22} />
                        </ThemeIcon>
                        <Group gap="xs">
                          <Badge color="teal" variant="light">
                            Новый
                          </Badge>
                          <Radio.Indicator />
                        </Group>
                      </Group>
                      <Box>
                        <Text fw={700} size="lg">
                          Все вопросы
                        </Text>
                        <Text size="sm" c="dimmed" mt={4}>
                          Быстро отвечайте на все вопросы на одной странице.
                        </Text>
                      </Box>
                    </Stack>
                  </Radio.Card>
                </SimpleGrid>
              </Radio.Group>

              <Button
                size="lg"
                radius="md"
                onClick={handleStartTest}
                rightSection={<IconPlayerPlay size={20} />}
                disabled={!runnerMode}
                fullWidth
              >
                {runnerMode ? "Начать попытку" : "Сначала выберите режим"}
              </Button>
            </Stack>
          </Paper>
        </Container>
      </Center>
    );
  }

  if (runnerMode === "all-at-once") {
    return (
      <Flex direction="column" mih="100vh" bg="gray.0">
        <Box
          bg="white"
          py="md"
          style={{
            borderBottom: "1px solid var(--mantine-color-gray-3)",
            position: "sticky",
            top: 0,
            zIndex: 20,
          }}
        >
          <Container size="lg">
            <Group justify="space-between" mb="sm" align="flex-end">
              <Box style={{ minWidth: 0 }}>
                <Group gap="xs">
                  <Title order={4} lineClamp={1}>
                    {testTitle}
                  </Title>
                  <Badge color="teal" variant="light">
                    Все вопросы
                  </Badge>
                </Group>
                <Text size="sm" c="dimmed" mt={2}>
                  Заполнено {answeredCount} из {totalQuestions}
                </Text>
              </Box>
              <Text size="sm" fw={700} c={answeredCount === totalQuestions ? "teal" : "blue"}>
                {Math.round(completionPercent)}%
              </Text>
            </Group>
            <Progress
              value={completionPercent}
              size="sm"
              radius="xl"
              color={answeredCount === totalQuestions ? "teal" : "blue"}
            />
          </Container>
        </Box>

        <Container size="lg" w="100%" py={{ base: "md", sm: "xl" }}>
          <Stack gap="xl">
            {testStructure?.groups.map((group) => (
              <Stack key={group.id} gap="md">
                <Group justify="space-between">
                  <Title order={3}>{group.name}</Title>
                  <Badge variant="outline" color="gray">
                    {group.questions.length} вопрос(а)
                  </Badge>
                </Group>

                {group.questions.map((question) => {
                  const submission = userAnswersMap.get(question.id);
                  return (
                    <Box
                      id={`test-question-${question.id}`}
                      key={question.id}
                      style={{ scrollMarginTop: 120 }}
                    >
                      <QuestionRenderer
                        question={question}
                        questionNumber={questionNumberById.get(question.id) ?? 1}
                        onAnswerChange={handleAnswerChange}
                        currentSubmission={submission}
                        compact
                        showError={
                          showValidationErrors &&
                          !isSubmissionAnswered(submission)
                        }
                      />
                    </Box>
                  );
                })}
              </Stack>
            ))}
          </Stack>
        </Container>

        <Box
          bg="white"
          py="md"
          style={{
            borderTop: "1px solid var(--mantine-color-gray-3)",
            position: "sticky",
            bottom: 0,
            zIndex: 20,
          }}
        >
          <Container size="lg">
            <Group justify="space-between">
              <Text size="sm" c="dimmed">
                {answeredCount === totalQuestions
                  ? "Все ответы заполнены — можно завершать"
                  : `Осталось ответить: ${totalQuestions - answeredCount}`}
              </Text>
              <Button
                color="green"
                rightSection={<IconCheck size={20} />}
                onClick={handleFinishTest}
                loading={submitMutation.isPending}
              >
                Завершить тест
              </Button>
            </Group>
          </Container>
        </Box>
      </Flex>
    );
  }

  return (
    <Flex direction="column" h="100vh" bg="gray.0">
      <Box
        bg="white"
        style={{ borderBottom: "1px solid var(--mantine-color-gray-3)" }}
      >
        <Container size="md" py="md">
          <Group justify="space-between" mb="sm">
            <Group gap="xs" style={{ minWidth: 0 }}>
              <Title order={4} lineClamp={1}>
                {testTitle}
              </Title>
              <Badge variant="light">Обычный</Badge>
            </Group>
            <Text size="sm" fw={600} c="blue">
              Вопрос {currentQuestionIndex + 1} / {totalQuestions}
            </Text>
          </Group>

          <Progress
            value={classicProgressPercent}
            size="sm"
            radius="xl"
            color="blue"
            striped
            animated={!isLastQuestion}
          />
        </Container>
      </Box>

      <Box
        style={{ flex: 1, overflowY: "auto" }}
        py={{ base: "md", sm: "xl" }}
        px="md"
      >
        <Container size="md">
          <Paper
            shadow="sm"
            radius="md"
            p={{ base: "md", sm: "xl" }}
            withBorder
          >
            <QuestionRenderer
              question={currentQuestion}
              questionNumber={currentQuestionIndex + 1}
              onAnswerChange={handleAnswerChange}
              currentSubmission={currentSubmissionState}
            />
          </Paper>
        </Container>
      </Box>

      <Box
        bg="white"
        style={{ borderTop: "1px solid var(--mantine-color-gray-3)" }}
      >
        <Container size="md" py="md">
          <Group justify="space-between" align="center">
            <Text size="sm" c="dimmed" display={{ base: "none", sm: "block" }}>
              Ответ обязателен для перехода дальше
            </Text>

            <Button
              size="md"
              color={isLastQuestion ? "green" : "blue"}
              rightSection={
                isLastQuestion ? (
                  <IconCheck size={20} />
                ) : (
                  <IconArrowRight size={20} />
                )
              }
              onClick={handleNext}
              loading={submitMutation.isPending}
              style={{ flex: 1, maxWidth: 400, marginLeft: "auto" }}
            >
              {isLastQuestion ? "Завершить тест" : "Следующий вопрос"}
            </Button>
          </Group>
        </Container>
      </Box>
    </Flex>
  );
};

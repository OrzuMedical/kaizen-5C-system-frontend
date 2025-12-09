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
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import {
  IconArrowRight,
  // IconPlayerSkipForward,
  IconCheck,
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

  console.log(departmentName, "departmentName");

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
      });
      return;
    }

    startAttemptMutation.mutate(testId, {
      onSuccess: (solution) => {
        setSolutionId(solution.id);
        notifications.show({
          title: "Тест начат",
          message: `ID сессии: ${solution.id}`,
        });
      },
      onError: () =>
        notifications.show({
          title: "Ошибка",
          message: "Не удалось начать сессию. Проверьте права.",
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
          message: `Набрано баллов: ${solution.score} из ${solution.totalPointsPossible}`,
          icon: <IconCheck size={16} />,
          color: "green",
        });
        navigate(`/solutions/${solution.id}/result`);
        console.log("Test finished! Score:", solution.score);
      },
      onError: () =>
        notifications.show({
          title: "Ошибка",
          message: "Не удалось отправить ответы.",
        }),
    });
  };

  const handleNext = () => {
    if (!currentQuestion) return;

    if (!isAnswered) {
      notifications.show({
        title: "Внимание",
        message: "Пожалуйста, выберите ответ перед переходом.",
        color: "red",
      });
      return;
    }

    // Если это последний вопрос, завершаем тест
    if (isLastQuestion) {
      handleFinishTest();
    } else {
      // Переходим к следующему вопросу
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  // const handleSkip = () => {
  //   if (currentQuestion && !userAnswersMap.has(currentQuestion.id)) {
  //     handleAnswerChange({
  //       questionId: currentQuestion.id,
  //       selectedAnswerIds: null,
  //       userAnswerText: null,
  //     });
  //   }

  //   if (isLastQuestion) {
  //     handleFinishTest();
  //   } else {
  //     setCurrentQuestionIndex((prev) => prev + 1);
  //   }
  // };

  if (isLoadingStructure) {
    return (
      <Center style={{ height: "100vh" }}>
        <Loader size="lg" />
        <Text ml="md">Загрузка структуры теста...</Text>
      </Center>
    );
  }

  if (isErrorStructure || totalQuestions === 0) {
    return (
      <Center style={{ height: "100vh" }}>
        <Text color="red">
          Ошибка: Тест не найден или не содержит вопросов.
        </Text>
      </Center>
    );
  }

  if (!solutionId && !startAttemptMutation.isPending) {
    return (
      <Center style={{ height: "80vh", flexDirection: "column" }}>
        <Title order={2}>{testTitle}</Title>
        <Text mt="md" mb="lg">
          Готов начать тест? Всего **{totalQuestions}** вопросов.
        </Text>
        <Button onClick={handleStartTest} size="lg">
          Начать Попытку
        </Button>
      </Center>
    );
  }

  if (startAttemptMutation.isPending) {
    return (
      <Center style={{ height: "80vh" }}>
        <Loader size="lg" />
        <Text ml="md">Создание сессии...</Text>
      </Center>
    );
  }

  return (
    <Flex direction="column" style={{ height: "100vh" }}>
      <Box
        p="md"
        style={{ borderBottom: "1px solid var(--mantine-color-gray-2)" }}
      >
        <Group justify="space-between">
          <Title order={3}>Тест: {testTitle}</Title>
          <Text c="orange" fw={700}>
            🕒 15:42
          </Text>
        </Group>
        <Text c="dimmed" size="sm" mt="xs">
          Вопрос {currentQuestionIndex + 1} из {totalQuestions}
        </Text>
        <Progress value={progressPercent} mt="sm" size="lg" color="green" />
      </Box>

      <Box style={{ flexGrow: 1, overflowY: "auto" }}>
        <QuestionRenderer
          question={currentQuestion!}
          questionNumber={currentQuestionIndex + 1}
          onAnswerChange={handleAnswerChange}
          currentSubmission={currentSubmissionState}
        />
        <Text c="blue" size="sm" ta="center" mt="xl" mb="lg">
          Вы можете вернуться к пропущенным вопросам в конце теста.
        </Text>
      </Box>

      <Group
        justify="center"
        p="md"
        style={{
          borderTop: "1px solid var(--mantine-color-gray-2)",
          backgroundColor: "white",
        }}
      >
        {/* <Button
          variant="outline"
          color="red"
          size="lg"
          leftSection={<IconPlayerSkipForward size={24} />}
          onClick={handleSkip}
          disabled={submitMutation.isPending}
        >
          Пропустить
        </Button> */}

        <Button
          variant="filled"
          color="green"
          size="lg"
          rightSection={<IconArrowRight size={24} />}
          onClick={handleNext}
          loading={submitMutation.isPending}
          disabled={submitMutation.isPending}
        >
          {isLastQuestion ? "Отправить и Завершить" : "Следующий Вопрос"}
        </Button>
      </Group>
    </Flex>
  );
};

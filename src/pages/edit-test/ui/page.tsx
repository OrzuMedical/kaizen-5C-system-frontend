import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Center, Flex, Loader, Text, Title } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { CreateQuestionGroup } from "@/features/question-group";
import { CreateTestTitle } from "@/features/test-title";
import { useFetchTestById } from "@/features/tests/lib/hooks";
import { useQuestionStore, type QuestionGroup } from "@/entities/question";
import { useTestTitleStore } from "@/features/test-title/model/store";
import { APP_PATHS } from "@/shared/constants/app-paths";

interface DraftSnapshot {
  title: string;
  departmentNames: string[];
  groups: QuestionGroup[];
  activeGroupId: string | null;
}

export const EditTestPage = () => {
  const { id } = useParams<{ id: string }>();
  const testId = Number(id);
  const navigate = useNavigate();
  const snapshotRef = useRef<DraftSnapshot | null>(null);
  const hydratedTestIdRef = useRef<number | null>(null);

  if (snapshotRef.current === null) {
    const metadata = useTestTitleStore.getState();
    const questions = useQuestionStore.getState();
    snapshotRef.current = {
      title: metadata.title,
      departmentNames: [...metadata.departmentNames],
      groups: questions.groups,
      activeGroupId: questions.activeGroupId,
    };
  }

  const { data, isLoading, isError } = useFetchTestById(testId);

  useEffect(() => {
    if (!data || hydratedTestIdRef.current === testId) {
      return;
    }

    useTestTitleStore.getState().setTitle(data.title);
    useTestTitleStore
      .getState()
      .setDepartmentNames(data.departmentNames ?? []);
    useQuestionStore.getState().setGroups(data.groups);
    hydratedTestIdRef.current = testId;
  }, [data, testId]);

  useEffect(
    () => () => {
      const snapshot = snapshotRef.current;
      if (!snapshot) {
        return;
      }

      useTestTitleStore.getState().setTitle(snapshot.title);
      useTestTitleStore
        .getState()
        .setDepartmentNames(snapshot.departmentNames);
      useQuestionStore
        .getState()
        .setGroups(snapshot.groups, snapshot.activeGroupId);
    },
    []
  );

  if (!Number.isInteger(testId) || testId <= 0 || isError) {
    return (
      <Alert
        color="red"
        title="Тест недоступен"
        icon={<IconAlertCircle size={18} />}
      >
        Не удалось загрузить тест для редактирования. Проверьте права доступа.
      </Alert>
    );
  }

  if (isLoading || !data) {
    return (
      <Center h={300}>
        <Loader />
      </Center>
    );
  }

  return (
    <Flex direction="column">
      <Flex direction="column" mb="md">
        <Title fs="30px" fw="bold" order={2}>
          Редактирование теста
        </Title>
        <Text mt="8px" c="#4B5563">
          Измените название, отделения, группы, вопросы или ответы.
        </Text>
      </Flex>
      <CreateTestTitle />
      <CreateQuestionGroup
        testId={testId}
        onSaved={() => navigate(APP_PATHS.MY_TESTS)}
      />
    </Flex>
  );
};

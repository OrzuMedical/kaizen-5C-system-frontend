import {
  Box,
  Title,
  Text,
  Tabs,
  Button,
  Stack,
  ActionIcon,
  Group,
  Modal,
  TextInput,
  Flex,
  Notification,
  Anchor,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import {
  IconPlus,
  IconX,
  IconDeviceFloppy,
  IconCheck,
  IconAlertCircle,
} from "@tabler/icons-react";
import { useState } from "react";
// ... (DND импорты)
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  restrictToVerticalAxis,
  restrictToWindowEdges,
} from "@dnd-kit/modifiers";

import { QuestionCard } from "@/entities/question/ui/question-card";
import { useQuestionStore, type QuestionGroup } from "@/entities/question";
import { useTestTitleStore } from "@/features/test-title/model/store";
import { getFirstValidationError, TestStructureSchema } from "@/entities/question/model/schema";
// ⭐️ НОВЫЕ ИМПОРТЫ ДЛЯ СОХРАНЕНИЯ
import {
  useCreateTest,
  useUpdateTest,
} from "@/features/tests/lib/hooks";
import { AxiosError } from "axios";

interface CreateQuestionGroupProps {
  testId?: number;
  onSaved?: () => void;
}

export const CreateQuestionGroup = ({
  testId,
  onSaved,
}: CreateQuestionGroupProps) => {
  const groups = useQuestionStore((state) => state.groups);
  const activeGroupId = useQuestionStore((state) => state.activeGroupId);
  const setActiveGroup = useQuestionStore((state) => state.setActiveGroup);
  const addGroup = useQuestionStore((state) => state.addGroup);
  const addQuestion = useQuestionStore((state) => state.addQuestion);
  const deleteGroup = useQuestionStore((s) => s.deleteGroup);
  const reorderQuestions = useQuestionStore((s) => s.reorderQuestions);
  const resetGroups = useQuestionStore((s) => s.resetGroups); 


  const testTitle = useTestTitleStore((state) => state.title);
  const departmentNames = useTestTitleStore(
    (state) => state.departmentNames
  );
  const setTestTitleError = useTestTitleStore((state) => state.setError);
  const resetTestTitle = useTestTitleStore((state) => state.resetTitle); 
  
  const { 
    mutateAsync: createTestMutate, 
    isPending: isSaving, 
  } = useCreateTest(); 
  const {
    mutateAsync: updateTestMutate,
    isPending: isUpdating,
  } = useUpdateTest();

  // Состояние модального окна для ответа сервера
  const [saveModalOpened, { open: openSaveModal, close: closeSaveModal }] =
    useDisclosure(false);
  const [serverResponse, setServerResponse] = useState<string | null>(null);

  const [opened, { open, close }] = useDisclosure(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [
    deleteModalOpened,
    { open: openDeleteModal, close: closeDeleteModal },
  ] = useDisclosure(false);
  const [groupToDelete, setGroupToDelete] = useState<QuestionGroup | null>(
    null
  );
  const activeGroup = groups.find((g) => g.id === activeGroupId);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!activeGroup || !over) return;
    if (active.id !== over.id) {
      const oldIndex = activeGroup.questions.findIndex(
        (q) => q.id === active.id
      );
      const newIndex = activeGroup.questions.findIndex((q) => q.id === over.id);
      reorderQuestions(activeGroup.id, oldIndex, newIndex);
    }
  }

  const handleAddGroup = () => {
    if (newGroupName.trim()) {
      addGroup(newGroupName.trim());
      setNewGroupName("");
      close();
    }
  };

  const confirmDelete = (group: QuestionGroup) => {
    setGroupToDelete(group);
    openDeleteModal();
  };

  const handleDeleteGroup = () => {
    if (groupToDelete) {
      deleteGroup(groupToDelete.id);
      setGroupToDelete(null);
      closeDeleteModal();
    }
  };

  const handleSaveTest = async () => { 
    setTestTitleError(null); 

    const finalData = {
      title: testTitle,
      departmentNames,
      groups: groups,
    };

    const validationResult = TestStructureSchema.safeParse(finalData);

    if (!validationResult.success) {
      const errorMessage = getFirstValidationError(validationResult.error);
      const firstIssue = validationResult.error.issues[0];

      if (firstIssue.path[0] === "title") {
        setTestTitleError(firstIssue.message);
      }

      notifications.show({
        title: "Ошибка валидации",
        message: errorMessage,
        color: "red",
        icon: <IconAlertCircle size={16} />,
        autoClose: 8000,
      });
      
      console.error("ОШИБКА ВАЛИДАЦИИ:", validationResult.error.issues);
      return; 
    }

    
    try {
      const response = testId
        ? await updateTestMutate({
            id: testId,
            payload: validationResult.data,
          })
        : await createTestMutate(validationResult.data);

      if (testId) {
        notifications.show({
          title: "Изменения сохранены",
          message: `Тест «${response.title}» успешно обновлён.`,
          color: "green",
          icon: <IconCheck size={16} />,
        });
        onSaved?.();
        return;
      }

      resetTestTitle();
      resetGroups();
      
      const appUrl = import.meta.env.VITE_APP_URL || window.location.origin;
      const mockResponseUrl = `${appUrl}/tests/${response.id}`;
      setServerResponse(mockResponseUrl);
      openSaveModal();

      notifications.show({
        title: "Сохранение успешно!",
        message: `Тест ID ${response.id} успешно сохранен.`,
        color: "green",
        icon: <IconCheck size={16} />,
      });
      
    } catch (err) {
      // 5. Обработка ошибок API
      const axiosError = err as AxiosError<{ message: string }>;
      let errorMsg = axiosError.response?.data?.message || "Не удалось сохранить тест. Проверьте соединение и права доступа.";
      
      if (errorMsg.includes('uuid')) {
         errorMsg = "Ошибка базы данных: Некорректный формат ID. Обратитесь к разработчику (UUID/nanoid конфликт).";
      }

      notifications.show({
        title: "Ошибка сохранения",
        message: errorMsg,
        color: "red",
        icon: <IconAlertCircle size={16} />,
        autoClose: 8000,
      });

      console.error("API Error during save:", err);
    }
  };

  return (
    <Box p="md">
      <Flex justify="space-between" align="center" mb="sm">
        <Title order={3}>Группы Вопросов</Title>
        <Group justify="center">
          <Button
            leftSection={<IconDeviceFloppy size={18} />}
            bg="green"
            size="md"
            onClick={handleSaveTest}
            loading={isSaving || isUpdating}
          >
            {testId ? "Сохранить изменения" : "Сохранить Весь Тест"}
          </Button>
        </Group>
      </Flex>
      <Text c="dimmed" size="sm" mb="md">
        Разделите вопросы по темам, например: 1C, SQL, JS.
      </Text>

      {/* ... (Tabs и DND логика - без изменений) ... */}

      <Tabs
        value={activeGroupId}
        onChange={(value) => setActiveGroup(value as string)}
      >
        <Tabs.List>
          {groups.map((group) => (
            <Tabs.Tab
              key={group.id}
              value={group.id}
              rightSection={
                <ActionIcon
                  component="span"
                  size="xs"
                  color="gray"
                  variant="transparent"
                  onClick={(e) => {
                    e.stopPropagation();
                    confirmDelete(group);
                  }}
                  style={{
                    display: groups.length === 1 ? "none" : "block",
                    cursor: "pointer",
                  }}
                >
                  <IconX size={14} />
                </ActionIcon>
              }
            >
              {group.name}
            </Tabs.Tab>
          ))}
          <Button
            variant="subtle"
            size="sm"
            color="#2563EB"
            leftSection={<IconPlus size={16} />}
            onClick={open}
          >
            Добавить Группу
          </Button>
        </Tabs.List>
      </Tabs>

      {activeGroup ? (
        <Box mt="xl">
          <Title order={4}>Вопросы для группы: {activeGroup.name}</Title>
          <Text c="dimmed" size="sm" mb="lg">
            Добавьте вопросы и укажите правильные ответы для этой группы.
          </Text>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis, restrictToWindowEdges]}
          >
            <SortableContext
              items={activeGroup.questions.map((q) => q.id)}
              strategy={verticalListSortingStrategy}
            >
              <Stack>
                {activeGroup.questions.map((q) => (
                  <QuestionCard
                    key={q.id}
                    question={q}
                    groupId={activeGroup.id}
                  />
                ))}
              </Stack>
            </SortableContext>
          </DndContext>

          <Group justify="center" mt="xl">
            <Button
              leftSection={<IconPlus size={16} />}
              onClick={() => addQuestion(activeGroup.id)}
              bg={"#2563EB"}
            >
              Добавить Вопрос
            </Button>
          </Group>
        </Box>
      ) : (
        <Text mt="xl">
          Выберите или создайте группу, чтобы добавить вопросы.
        </Text>
      )}

      {/* Модальное окно "Добавить Группу" */}
      <Modal opened={opened} onClose={close} title="Новая группа">
        <TextInput
          label="Название группы"
          placeholder="Например: JavaScript"
          value={newGroupName}
          onChange={(e) => setNewGroupName(e.currentTarget.value)}
          data-autofocus
        />
        <Button fullWidth mt="md" bg="#2563EB" onClick={handleAddGroup}>
          Создать
        </Button>
      </Modal>

      {/* Модальное окно для подтверждения удаления */}
      <Modal
        opened={deleteModalOpened}
        onClose={closeDeleteModal}
        title={`Удалить группу "${groupToDelete?.name}"?`}
        centered
      >
        <Text c="red" size="sm">
          Вы уверены? Это действие необратимо. Все вопросы в этой группе будут
          также удалены.
        </Text>
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={closeDeleteModal}>
            Отмена
          </Button>
          <Button color="red" onClick={handleDeleteGroup}>
            Удалить
          </Button>
        </Group>
      </Modal>

      <Modal
        opened={saveModalOpened}
        onClose={closeSaveModal}
        title="Тест успешно создан!"
        centered
      >
        <Notification
          icon={<IconCheck size={18} />}
          color="teal"
          title="Готово!"
          withCloseButton={false}
        >
          <Text>Ваш тест успешно сохранен и опубликован.</Text>
          <Text mt="sm" fz="sm">
            Ссылка:
            <Anchor
              href={serverResponse || "#"}
              target="_blank"
              ml="xs"
              fw={500}
            >
              {serverResponse}
            </Anchor>
          </Text>
        </Notification>
        <Button fullWidth mt="md" onClick={closeSaveModal}>
          Закрыть
        </Button>
      </Modal>
    </Box>
  );
};

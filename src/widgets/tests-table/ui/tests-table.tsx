import { TestControls } from "@/features/tests/search-and-filter";
import { OTable } from "@/shared/ui/table";
import { useState, useMemo, type Dispatch } from "react";
import {
  Badge,
  Group,
  Text,
  Loader,
  Center,
  Modal,
  Button,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconPencil,
  IconTrash,
  IconExternalLink,
} from "@tabler/icons-react";
import { useGenerateRandomColor } from "@/shared/hooks/use-generate-random-color";
import type { ColumnDefinition, OTableAction } from "@/shared/ui/table/types"; // Добавили OTableAction
import type { TestItem } from "@/features/tests/api/test.api";
import { useDeleteTest, useTestsList } from "@/features/tests/lib/hooks";
import { Link, useNavigate } from "react-router-dom";

// --- ХУК КОЛОНОК И ДЕЙСТВИЙ ---

interface UseTestColumnsResult {
  columns: ColumnDefinition<TestItem>[];
  actions: OTableAction<TestItem>[];
}

const useTestColumns = (
  onEdit: (test: TestItem) => void,
  onDelete: (test: TestItem) => void
): UseTestColumnsResult => {
  const getGroupColor = useGenerateRandomColor();

  // 1. Определяем действия для таблицы
  const actions: OTableAction<TestItem>[] = useMemo(
    () => [
      {
        type: "custom", // Используем custom для иконки карандаша
        label: "Редактировать",
        icon: <IconPencil size={18} />,
        onClick: onEdit,
        isVisible: (test) => test.canEdit,
      },
      {
        type: "custom", // Используем custom для иконки корзины
        label: "Удалить",
        icon: <IconTrash size={18} color="var(--mantine-color-red-6)" />,
        onClick: onDelete,
        isVisible: (test) => test.canEdit,
      },
    ],
    [onEdit, onDelete]
  );

  // 2. Определяем колонки
  const columns = useMemo<ColumnDefinition<TestItem>[]>(
    () => [
      { key: "title" as const, label: "Название Теста", sortable: true },
      {
        key: "groupsNames" as const,
        label: "Группы",
        sortable: false,
        render: (test: TestItem) => (
          <Group maw={200} gap="xs" wrap="wrap">
            {test.groupsNames.map((group) => (
              <Badge
                key={group}
                color={getGroupColor(group)}
                variant="light"
                radius="sm"
              >
                {group}
              </Badge>
            ))}
          </Group>
        ),
      },
      {
        key: "departmentNames" as const,
        label: "Отделения",
        sortable: false,
        render: (test: TestItem) => (
          <Group maw={260} gap="xs" wrap="wrap">
            {(test.departmentNames ?? []).length > 0 ? (
              test.departmentNames.map((department) => (
                <Badge key={department} color="blue" variant="light" radius="sm">
                  {department}
                </Badge>
              ))
            ) : (
              <Badge color="gray" variant="light" radius="sm">
                Все отделения
              </Badge>
            )}
          </Group>
        ),
      },
      {
        key: "id" as const,
        label: "Ссылка",
        sortable: false,
        render: (test: TestItem) => (
          <Button
            component={Link}
            to={`/tests/${test.id}`} // Используем относительный путь
            variant="subtle"
            size="compact-xs"
            rightSection={<IconExternalLink size={14} />}
          >
            Открыть
          </Button>
        ),
      },
      {
        key: "questionsCount" as const,
        label: "Вопросов",
        sortable: true,
        numeric: true,
      },
      {
        key: "createdAt" as const,
        label: "Дата",
        sortable: true,
        render: (test: TestItem) =>
          new Date(test.createdAt).toLocaleDateString("ru-RU"),
      },
      // Важно: Добавляем колонку actions, чтобы OTable знал, где рисовать кнопки
      { key: "actions" as const, label: "", actions: actions },
    ],
    [getGroupColor, actions]
  );

  return { columns, actions };
};

// --- ОСНОВНОЙ КОМПОНЕНТ ---

export const TestsTableWidget = () => {
  const navigate = useNavigate();

  // Состояние
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("createdAt_desc");

  // Модальное окно и удаление
  const [
    deleteModalOpened,
    { open: openDeleteModal, close: closeDeleteModal },
  ] = useDisclosure(false);
  const [testToDelete, setTestToDelete] = useState<TestItem | null>(null);

  // API
  const deleteMutation = useDeleteTest();
  const { data: testsData, isLoading, isError } = useTestsList();

  // Обработчики событий
  const handleEdit = (test: TestItem) => {
    navigate(`/tests/${test.id}/edit`);
  };

  const handleDeleteClick = (test: TestItem) => {
    setTestToDelete(test);
    openDeleteModal();
  };

  // Вызов хука колонок (передаем обработчики внутрь)
  const { columns, actions } = useTestColumns(handleEdit, handleDeleteClick);

  // Подтверждение удаления
  const handleExecuteDelete = () => {
    if (testToDelete) {
      // deleteMutation.mutate(testToDelete.id, {
      //   onSuccess: () => {
      //     notifications.show({
      //       title: "Успешно",
      //       message: `Тест "${testToDelete.title}" удален.`,
      //       color: "green",
      //       icon: <IconCheck size={16} />,
      //     });
      //     closeDeleteModal();
      //     setTestToDelete(null);
      //   },
      //   onError: (error) => {
      //     notifications.show({
      //       title: "Ошибка",
      //       message: "Не удалось удалить тест.",
      //       color: "red",
      //       icon: <IconAlertCircle size={16} />,
      //     });
      //     console.error("Delete Error:", error);
      //   },
      // });

      alert("Временно недоступно для безопасности!");
    }
  };

  // Фильтрация
  const filteredTests = useMemo(() => {
    const tests: TestItem[] = testsData || [];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      return tests.filter((test) => test.title.toLowerCase().includes(term));
    }
    return tests;
  }, [searchTerm, testsData]);

  //

  if (isLoading) {
    return (
      <Center p="xl" style={{ height: 300 }}>
        <Loader size="lg" />
        <Text ml="md">Загрузка тестов...</Text>
      </Center>
    );
  }

  if (isError) {
    return (
      <Center p="xl" style={{ height: 300 }}>
        <Text c="red">
          Ошибка загрузки тестов. Проверьте соединение с сервером.
        </Text>
      </Center>
    );
  }

  return (
    <>
      <TestControls
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        sortBy={sortBy}
        onSortChange={setSortBy as Dispatch<string>}
      />

      <OTable<TestItem>
        data={filteredTests}
        columns={columns}
        sortBy={sortBy}
        searchTerms={searchTerm}
        searchKey={"title"}
        noDataMessage="Нет созданных тестов"
        onSortChange={setSortBy}
        actions={actions} // Передаем actions в таблицу
      />

      {/* Модальное окно подтверждения удаления */}
      <Modal
        opened={deleteModalOpened}
        onClose={closeDeleteModal}
        title={<Text fw={700}>Удаление теста</Text>}
        centered
      >
        <Text size="sm" mb="lg">
          Вы уверены, что хотите удалить тест <b>"{testToDelete?.title}"</b>?{" "}
          <br />
          Это действие необратимо, и вся статистика по этому тесту будет
          утеряна.
        </Text>
        <Group justify="flex-end">
          <Button
            variant="default"
            onClick={closeDeleteModal}
            disabled={deleteMutation.isPending}
          >
            Отмена
          </Button>
          <Button
            color="red"
            onClick={handleExecuteDelete}
            loading={deleteMutation.isPending}
          >
            Удалить
          </Button>
        </Group>
      </Modal>
    </>
  );
};

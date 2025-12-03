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
import { notifications } from "@mantine/notifications";
import { IconCheck, IconAlertCircle } from "@tabler/icons-react";
import { useGenerateRandomColor } from "@/shared/hooks/use-generate-random-color";
import type { ColumnDefinition, OTableAction } from "@/shared/ui/table/types";
import type { TestItem } from "@/features/tests/api/test.api";
import { useDeleteTest, useTestsList } from "@/features/tests/lib/hooks";
import { Link } from "react-router-dom";

const handleEdit = (test: TestItem) =>
  console.log("Редактировать:", test.title);

interface UseTestColumnsResult {
  columns: ColumnDefinition<TestItem>[];
  actions: OTableAction<TestItem>[];
}

const useTestColumns = (
  handleDeleteConfirm: (test: TestItem) => void
): UseTestColumnsResult => {
  const getGroupColor = useGenerateRandomColor();

  const testActions: OTableAction<TestItem>[] = useMemo(
    () => [
      { type: "edit", onClick: handleEdit },
      { type: "delete", onClick: handleDeleteConfirm },
    ],
    [handleDeleteConfirm]
  );

  const columns = useMemo(
    () => [
      { key: "title" as const, label: "Название Теста", sortable: true },
      {
        key: "groupsNames" as const,
        label: "Группы",
        sortable: false,
        render: (test: TestItem) => (
          <Group gap="xs" wrap="wrap">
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
        key: "id" as const,
        label: "Ссылка на теста",
        sortable: false,
        render: (test: TestItem) => (
          <Group gap="xs" wrap="wrap">
            {test.groupsNames.map((group) => (
              <Link
                key={group}
                color={getGroupColor(group)}
                to={`${import.meta.env.VITE_APP_URL}/tests/${test.id}`}
              >
                {`${import.meta.env.VITE_APP_URL}/tests/${test.id}`}
              </Link>
            ))}
          </Group>
        ),
      },
      {
        key: "questionsCount" as const,
        label: "Кол-во Вопросов",
        sortable: true,
        numeric: true,
      },
      {
        key: "createdAt" as const,
        label: "Дата Создания",
        sortable: true,
        render: (test: TestItem) =>
          new Date(test.createdAt).toLocaleDateString("ru-RU"),
      },
      { key: "actions" as const, label: "Действия" },
    ],
    [getGroupColor]
  );

  return { columns, actions: testActions };
};

export const TestsTableWidget = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("createdAt_desc");

  const [
    deleteModalOpened,
    { open: openDeleteModal, close: closeDeleteModal },
  ] = useDisclosure(false);
  const [testToDelete, setTestToDelete] = useState<TestItem | null>(null);

  const deleteMutation = useDeleteTest();
  const { data: testsData, isLoading, isError } = useTestsList();

  const handleDeleteConfirm = (test: TestItem) => {
    setTestToDelete(test);
    openDeleteModal();
  };

  const { columns, actions } = useTestColumns(handleDeleteConfirm);

  const handleExecuteDelete = () => {
    if (testToDelete) {
      deleteMutation.mutate(testToDelete.id, {
        onSuccess: () => {
          notifications.show({
            title: "Успешно",
            message: `Тест "${testToDelete.title}" удален.`,
            color: "green",
            icon: <IconCheck size={16} />,
          });
          closeDeleteModal();
          setTestToDelete(null);
        },
        onError: (error) => {
          notifications.show({
            title: "Ошибка удаления",
            message: "Не удалось удалить тест. Проверьте права.",
            color: "red",
            icon: <IconAlertCircle size={16} />,
          });
          console.error("Delete Error:", error);
        },
      });
    }
  };

  const filteredTests = useMemo(() => {
    const tests: TestItem[] = testsData || [];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      return tests.filter((test) => test.title.toLowerCase().includes(term));
    }
    return tests;
  }, [searchTerm, testsData]);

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
        <Text color="red">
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
        onSortChange={setSortBy as Dispatch<string>} // Ассерт для совместимости
      />

      <OTable<TestItem>
        data={filteredTests}
        columns={columns}
        sortBy={sortBy}
        searchTerms={searchTerm}
        searchKey={"title"}
        noDataMessage="Нет созданных тестов"
        onSortChange={setSortBy}
        actions={actions}
      />

      {/* Модальное окно подтверждения удаления */}
      <Modal
        opened={deleteModalOpened}
        onClose={closeDeleteModal}
        title={`Удалить тест "${testToDelete?.title}"?`}
        centered
      >
        <Text c="red" size="sm">
          Вы уверены, что хотите удалить тест? Это действие необратимо.
        </Text>
        <Group justify="flex-end" mt="md">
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

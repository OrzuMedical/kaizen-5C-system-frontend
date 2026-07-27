import { OTable } from "@/shared/ui/table";
import { useMemo, useState, useCallback } from "react";
import {
  Button,
  Group,
  Text,
  rem,
  Box,
  TextInput,
  Select,
  Flex,
  Center,
  Loader,
  Stack,
  Modal,
  Badge,
} from "@mantine/core";
import {
  IconSearch,
  IconListDetails,
  IconCircleFilled,
  IconTrash,
  IconEye,
} from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { useNavigate } from "react-router-dom";

import type { ColumnDefinition, OTableAction } from "@/shared/ui/table/types";
import type { UserSolutionItem } from "@/entities/analytics/model/types";
import { useAvailableDepartments } from "@/features/departments/hooks/use-departments";

// Импортируем хуки
import { 
  useUserAllSolutions, 
  useDeleteUserSolution 
} from "@/features/analystics/lib/hooks";

// --- КОМПОНЕНТЫ УПРАВЛЕНИЯ ФИЛЬТРАМИ ---

interface FilterControlsProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  departmentFilter: string;
  onDepartmentFilterChange: (value: string) => void;
  branchFilter: string;
  onBranchFilterChange: (value: string) => void;
}

const FilterControls = ({
  searchTerm,
  onSearchChange,
  departmentFilter,
  onDepartmentFilterChange,
  branchFilter,
  onBranchFilterChange,
}: FilterControlsProps) => {
  const { data: departments = [] } = useAvailableDepartments();
  const departmentsData = useMemo(() => {
    const names = Array.from(
      new Set(departments.map((department) => department.name))
    );
    return ["Все Отделы", ...names];
  }, [departments]);

  return (
    <Flex gap="md" mb="xl" align="center" direction={{ base: 'column', sm: 'row' }}>
      <TextInput
        placeholder="Поиск по названию теста"
        leftSection={<IconSearch size={16} />}
        value={searchTerm}
        onChange={(event) => onSearchChange(event.currentTarget.value)}
        style={{ flexGrow: 1, width: '100%' }}
      />
      <Select
        placeholder="Все Отделы"
        data={departmentsData} // Передаем корректный массив
        value={departmentFilter}
        onChange={(value) => onDepartmentFilterChange(value || "Все Отделы")}
        leftSection={<IconListDetails size={16} />}
        style={{ width: '100%', sm: 'auto' }}
        searchable // Добавлено для удобного поиска по длинному списку
      />
      <Select
        placeholder="Все Филиалы"
        data={["Все Филиалы", "Москва", "Санкт-Петербург"]} // При желании это тоже можно сделать динамическим
        value={branchFilter}
        onChange={(value) => onBranchFilterChange(value || "Все Филиалы")}
        leftSection={<IconCircleFilled size={16} />}
        style={{ width: '100%', sm: 'auto' }}
      />
    </Flex>
  );
};

// --- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ---

const getTestMeta = (title: string) => {
  if (title.includes("JavaScr"))
    return { icon: "JS", color: "blue", description: "Основы программирования" };
  if (title.includes("SQL"))
    return { icon: "SQL", color: "gray", description: "Управление данными" };
  if (title.includes("HR"))
    return { icon: "HR", color: "red", description: "Основы управления" };
  return { icon: "T", color: "teal", description: "Общий тест" };
};

const getScoreColor = (percent: number) => {
  if (percent >= 90) return "green";
  if (percent >= 75) return "lime";
  if (percent >= 60) return "orange";
  return "red";
};

// --- ХУК КОНФИГУРАЦИИ КОЛОНОК ---

interface UseSolutionColumnsResult {
  columns: ColumnDefinition<UserSolutionItem>[];
  actions: OTableAction<UserSolutionItem>[];
}

const useSolutionColumns = (
  handleViewDetails: (solution: UserSolutionItem) => void,
  handleDeleteRequest: (solution: UserSolutionItem) => void
): UseSolutionColumnsResult => {
  const navigate = useNavigate();

  const actions: OTableAction<UserSolutionItem>[] = useMemo(
    () => [
      { 
        type: "custom", 
        label: "Подробнее",
        icon: <IconEye size={18} />, 
        onClick: handleViewDetails 
      },
      {
        type: "custom", 
        label: "Удалить",
        icon: <IconTrash size={18} color="var(--mantine-color-red-6)" />, 
        onClick: handleDeleteRequest,
      }
    ],
    [handleViewDetails, handleDeleteRequest]
  );

  const columns = useMemo<ColumnDefinition<UserSolutionItem>[]>(
    () => [
      {
        key: "testTitle" as const,
        label: "Название Теста",
        sortable: true,
        render: (solution: UserSolutionItem) => {
          const meta = getTestMeta(solution.testTitle);
          return (
            <Group
              gap="sm"
              wrap="nowrap"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate("/solutions/" + solution.id + "/result")}
            >
              <Box
                w={rem(32)}
                h={rem(32)}
                style={{
                  borderRadius: "50%",
                  backgroundColor: meta.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0
                }}
              >
                <Text fw={700} c="white" size="xs">
                  {meta.icon}
                </Text>
              </Box>
              <Stack gap={2}>
                <Text fw={600} lineClamp={1}>{solution.testTitle}</Text>
                <Text c="dimmed" size="xs">
                  {meta.description}
                </Text>
              </Stack>
            </Group>
          );
        },
      },
      {
        key: "completedAt" as const,
        label: "Дата",
        sortable: true,
        render: (solution: UserSolutionItem) => (
          <Stack gap={2}>
            {solution.completedAt ? (
              <>
                <Text size="sm">
                  {new Date(solution.completedAt).toLocaleDateString("ru-RU")}
                </Text>
                <Text c="dimmed" size="xs">
                  {new Date(solution.completedAt).toLocaleTimeString("ru-RU", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              </>
            ) : (
              <Badge color="yellow" size="sm">В процессе</Badge>
            )}
          </Stack>
        ),
      },
      {
        key: "score" as const,
        label: "Результат",
        sortable: true,
        numeric: true,
        render: (solution: UserSolutionItem) => {
            const total = solution.totalPointsPossible || 1; 
            const percent = Math.round((solution.score / total) * 100);
            const color = getScoreColor(percent);
          
          return (
            <Group gap="xs" wrap="nowrap">
              <Stack gap={0} align="flex-end" w={60}>
                 <Text fw={700} size="sm">
                    {solution.score} / {solution.totalPointsPossible}
                  </Text>
                  <Text fw={700} c={color} size="xs">
                    {percent}%
                  </Text>
              </Stack>
             
              <Box
                w={rem(50)}
                h={rem(4)}
                style={{
                  backgroundColor: "#eee",
                  borderRadius: rem(2),
                  overflow: "hidden",
                }}
              >
                <Box
                  w={`${percent}%`}
                  h="100%"
                  style={{ backgroundColor: color }}
                ></Box>
              </Box>
            </Group>
          );
        },
      },
      { key: "departmentName" as const, label: "Отдел", sortable: true },
      { key: "branchName" as const, label: "Филиал", sortable: true },
      { key: "actions" as const, label: "", actions: actions },
    ],
    [handleViewDetails, actions, navigate]
  );

  return { columns, actions };
};

// --- ОСНОВНОЙ КОМПОНЕНТ ---

export const UserTestsHistoryWidget = ({
  targetUserId,
}: {
  targetUserId: number;
}) => {
  const navigate = useNavigate();

  // 1. Состояние
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("Все Отделы");
  const [branchFilter, setBranchFilter] = useState("Все Филиалы");
  const [sortBy, setSortBy] = useState("completedAt_desc");
  const [solutionToDelete, setSolutionToDelete] = useState<UserSolutionItem | null>(null);

  // 2. Хуки API
  const {
    data: solutionsData,
    isLoading,
    isError,
  } = useUserAllSolutions(targetUserId);

  const deleteMutation = useDeleteUserSolution();

  // 3. Обработчики
  const handleViewDetails = useCallback((solution: UserSolutionItem) => {
    navigate(`/solutions/${solution.id}/result`);
  }, [navigate]);

  const handleDeleteRequest = useCallback((solution: UserSolutionItem) => {
    setSolutionToDelete(solution);
  }, []);

  const handleConfirmDelete = () => {
    if (!solutionToDelete) return;

    deleteMutation.mutate(solutionToDelete.id, {
      onSuccess: () => {
        notifications.show({
          title: "Успешно",
          message: "Результат теста удален из истории",
          color: "green",
          icon: <IconTrash size={16} />,
        });
        setSolutionToDelete(null);
      },
      onError: () => {
        notifications.show({
          title: "Ошибка",
          message: "Не удалось удалить запись. Попробуйте позже.",
          color: "red",
        });
      },
    });
  };

  const { columns, actions } = useSolutionColumns(handleViewDetails, handleDeleteRequest);

  // 4. Фильтрация
  const filteredSolutions = useMemo(() => {
    let solutions = solutionsData || [];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      solutions = solutions.filter((s) =>
        s.testTitle.toLowerCase().includes(term)
      );
    }

    if (departmentFilter !== "Все Отделы") {
      solutions = solutions.filter(
        (s) => s.departmentName === departmentFilter
      );
    }

    if (branchFilter !== "Все Филиалы") {
      solutions = solutions.filter((s) => s.branchName === branchFilter);
    }

    return solutions;
  }, [searchTerm, departmentFilter, branchFilter, solutionsData]);

  const handleSortChange = useCallback(
    (newSortBy: string) => setSortBy(newSortBy),
    []
  );

  // 5. Рендер
  if (isLoading) {
    return (
      <Center style={{ height: 400 }}>
        <Loader size="lg" />
        <Text ml="md">Загрузка истории тестов...</Text>
      </Center>
    );
  }

  if (isError) {
    return (
      <Center style={{ height: 200 }}>
        <Text c="red" ta="center">Ошибка загрузки данных.</Text>
      </Center>
    );
  }

  return (
    <Box>
      <FilterControls
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        departmentFilter={departmentFilter}
        onDepartmentFilterChange={setDepartmentFilter}
        branchFilter={branchFilter}
        onBranchFilterChange={setBranchFilter}
      />

      <OTable<UserSolutionItem>
        data={filteredSolutions}
        columns={columns}
        sortBy={sortBy}
        searchTerms={searchTerm}
        searchKey={["testTitle", "departmentName", "branchName"]}
        noDataMessage="Нет завершенных тестов, соответствующих фильтрам."
        actions={actions}
        onSortChange={handleSortChange}
      />
      
      <Text size="sm" c="dimmed" mt="md" ta="right">
        Всего записей: {filteredSolutions.length}
      </Text>

      {/* --- МОДАЛЬНОЕ ОКНО --- */}
      <Modal 
        opened={!!solutionToDelete} 
        onClose={() => setSolutionToDelete(null)}
        title={
          <Group>
            <IconTrash color="red" size={20} />
            <Text fw={700}>Удаление результата</Text>
          </Group>
        }
        centered
        overlayProps={{
          backgroundOpacity: 0.55,
          blur: 3,
        }}
      >
        <Stack gap="md">
          <Text size="sm">
            Вы собираетесь безвозвратно удалить результат прохождения теста.
            Это действие нельзя будет отменить.
          </Text>
          
          {solutionToDelete && (
            <Box 
              p="sm" 
              style={{ 
                backgroundColor: 'var(--mantine-color-red-0)', 
                border: '1px solid var(--mantine-color-red-2)',
                borderRadius: '8px'
              }}
            >
              <Text fw={700} size="sm">{solutionToDelete.testTitle}</Text>
              <Group justify="space-between" mt={4}>
                <Text size="xs" c="dimmed">
                  Дата: {new Date(solutionToDelete.completedAt || Date.now()).toLocaleDateString()}
                </Text>
                <Badge color="red" variant="light">
                    Счет: {solutionToDelete.score}
                </Badge>
              </Group>
            </Box>
          )}

          <Group justify="flex-end" mt="md">
            <Button 
                variant="default" 
                onClick={() => setSolutionToDelete(null)}
                disabled={deleteMutation.isPending}
            >
              Отмена
            </Button>
            <Button 
              color="red" 
              onClick={handleConfirmDelete}
              loading={deleteMutation.isPending}
            >
              Удалить навсегда
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Box>
  );
};

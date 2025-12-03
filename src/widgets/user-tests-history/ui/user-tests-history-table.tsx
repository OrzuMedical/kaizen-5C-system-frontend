// widgets/user-tests-history/ui.tsx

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
} from "@mantine/core";
import {
  IconSearch,
  IconFilter,
  IconListDetails,
  IconCircleFilled,
} from "@tabler/icons-react";

import type { ColumnDefinition, OTableAction } from "@/shared/ui/table/types";
import type { UserSolutionItem } from "@/entities/analytics/model/types";
// ⚠️ Замените на ваш фактический путь к хуку
import { useUserAllSolutions } from "@/features/analystics/lib/hooks";
import { useNavigate } from "react-router-dom";
import { DEPARTMENTS_OPTIONS } from "@/shared/constants/departments";

// 1. ВЫНЕСЕННЫЕ КОМПОНЕНТЫ И ХУКИ (для стабильного порядка вызовов)
// --- Компонент управления фильтрами ---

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
}: FilterControlsProps) => (
  <Flex gap="md" mb="xl" align="center">
    <TextInput
      placeholder="Поиск по названию теста"
      leftSection={<IconSearch size={16} />}
      value={searchTerm}
      onChange={(event) => onSearchChange(event.currentTarget.value)}
      style={{ flexGrow: 1 }}
    />
    <Select
      placeholder="Все Отделы"
      data={DEPARTMENTS_OPTIONS}
      value={departmentFilter}
      onChange={(value) => onDepartmentFilterChange(value || "Все Отделы")}
      leftSection={<IconListDetails size={16} />}
    />
    <Select
      placeholder="Все Филиалы"
      data={["Все Филиалы", "Москва", "Санкт-Петербург"]}
      value={branchFilter}
      onChange={(value) => onBranchFilterChange(value || "Все Филиалы")}
      leftSection={<IconCircleFilled size={16} />}
    />
    <Button variant="default" leftSection={<IconFilter size={16} />}>
      Фильтр
    </Button>
  </Flex>
);

// --- Вспомогательные функции для рендеринга ---

const getTestMeta = (title: string) => {
  if (title.includes("JavaScr"))
    return {
      icon: "JS",
      color: "blue",
      description: "Основы программирования",
    };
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

// --- Хук для определения колонок ---

interface UseSolutionColumnsResult {
  columns: ColumnDefinition<UserSolutionItem>[];
  actions: OTableAction<UserSolutionItem>[];
}

const useSolutionColumns = (
  handleViewDetails: (solution: UserSolutionItem) => void
): UseSolutionColumnsResult => {
  const actions: OTableAction<UserSolutionItem>[] = useMemo(
    () => [{ type: "custom", label: "Подробнее", onClick: handleViewDetails }],
    [handleViewDetails]
  );

  const navigate = useNavigate();

  const columns = useMemo(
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
                }}
              >
                <Text fw={700} c="white" size="xs">
                  {meta.icon}
                </Text>
              </Box>
              <Stack gap={2}>
                <Text fw={600}>{solution.testTitle}</Text>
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
        label: "Дата Завершения",
        sortable: true,
        render: (solution: UserSolutionItem) => (
          <Stack gap={2}>
            {solution.completedAt ? (
              <>
                <Text>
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
              <Text c="dimmed">—</Text>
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
          const percent = Math.round(
            (solution.score / solution.totalPointsPossible) * 100
          );
          const color = getScoreColor(percent);
          return (
            <Group gap="xs" wrap="nowrap">
              <Text fw={700}>
                {solution.score} / {solution.totalPointsPossible}
              </Text>
              <Text fw={700} c={color}>
                {percent}%
              </Text>
              <Box
                w={rem(60)}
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
      { key: "actions" as const, label: "Действия", actions: actions },
    ],
    [handleViewDetails]
  );

  return { columns, actions };
};

// 2. ОСНОВНОЙ КОМПОНЕНТ (UsersTestsHistoryWidget)

export const UserTestsHistoryWidget = ({
  targetUserId,
}: {
  targetUserId: number;
}) => {
  // 1. ⭐️ ХУКИ СОСТОЯНИЯ (ДОЛЖНЫ БЫТЬ ПЕРВЫМИ)
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("Все Отделы");
  const [branchFilter, setBranchFilter] = useState("Все Филиалы");
  const [sortBy, setSortBy] = useState("completedAt_desc");

  // 2. ⭐️ ХУКИ API
  const {
    data: solutionsData,
    isLoading,
    isError,
  } = useUserAllSolutions(targetUserId);

  // 3. ⭐️ ХУКИ ДЛЯ ПРОПСОВ И ДАННЫХ
  const handleViewDetails = (solution: UserSolutionItem) => {
    console.log("Показать детали решения:", solution.id);
  };
  const { columns, actions } = useSolutionColumns(handleViewDetails);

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

  // ⭐️ Хендлер для сортировки (useCallback)
  const handleSortChange = useCallback(
    (newSortBy: string) => setSortBy(newSortBy),
    []
  );

  // 4. УСЛОВНЫЕ RETURN'ы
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
      <Text color="red" ta="center">
        Ошибка загрузки данных.
      </Text>
    );
  }

  // 5. РЕНДЕРИНГ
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
        noDataMessage="Нет завершенных тестов в выбранном периоде."
        actions={actions}
        onSortChange={handleSortChange}
      />
      <Text size="sm" c="dimmed" mt="md">
        Показано {filteredSolutions.length} из {solutionsData?.length || 0}{" "}
        результатов
      </Text>
    </Box>
  );
};

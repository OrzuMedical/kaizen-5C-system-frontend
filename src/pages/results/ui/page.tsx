import { useState } from "react";
import {
  Container,
  Title,
  Grid,
  Group,
  TextInput,
  Paper,
  Divider,
  NumberInput,
  Stack,
  Button,
} from "@mantine/core";
import { IconFilter, IconUserSearch } from "@tabler/icons-react";

// Import your widgets

import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { BranchReportWidget } from "@/widgets/analytics/branch-report/branch-report";
import { DepartmentReportWidget } from "@/widgets/analytics/department-report/department-report";
import { UserSolutionsWidget } from "@/widgets/analytics/user-solution/user-solution";

export const ResultsPage = () => {
  // State for Analytics Filters (Date Range)
  const [filters, setFilters] = useState<ReportQueryFilters>({
    startDate: "",
    endDate: "",
  });

  // State for User Lookup (for UserSolutionsWidget)
  const [targetUserId, setTargetUserId] = useState<number>(1); // Defaulting to ID 1 for demo
  const [userInput, setUserInput] = useState<number | string>(1);

  const handleApplyFilters = () => {
    // Logic to force refetch if needed, usually React Query handles this
    // automatically when the 'filters' object prop changes in the widgets.
    console.log("Filters applied:", filters);
  };

  const handleUserSearch = () => {
    if (typeof userInput === "number") {
      setTargetUserId(userInput);
    }
  };

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        {/* --- Header & Global Filters --- */}
        <Paper p="md" shadow="xs" radius="md" withBorder>
          <Group justify="space-between" align="flex-end">
            <Title order={2}>Аналитика и Результаты</Title>

            <Group align="flex-end">
              <TextInput
                label="С даты"
                type="date"
                value={filters.startDate}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, startDate: e.target.value }))
                }
              />
              <TextInput
                label="По дату"
                type="date"
                value={filters.endDate}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, endDate: e.target.value }))
                }
              />
              {/* Optional: Button to trigger refetch if you don't want auto-refetch on type */}
              <Button
                leftSection={<IconFilter size={16} />}
                variant="light"
                onClick={handleApplyFilters}
              >
                Обновить
              </Button>
            </Group>
          </Group>
        </Paper>

        {/* --- Main Analytics Dashboard --- */}
        <Grid gutter="lg">
          {/* Left Column: Branch Stats */}
          <Grid.Col span={{ base: 12, md: 6 }}>
            <BranchReportWidget filters={filters} />
          </Grid.Col>

          {/* Right Column: Department Stats & AI Insights */}
          <Grid.Col span={{ base: 12, md: 6 }}>
            <DepartmentReportWidget filters={filters} />
          </Grid.Col>
        </Grid>

        <Divider
          my="md"
          label="Детализация по пользователю"
          labelPosition="center"
        />

        {/* --- User Specific Section --- */}
        <Stack>
          <Group align="flex-end">
            <NumberInput
              label="ID Пользователя"
              placeholder="Введите ID"
              value={userInput}
              onChange={setUserInput}
              min={1}
              allowNegative={false}
            />
            <Button
              leftSection={<IconUserSearch size={16} />}
              onClick={handleUserSearch}
            >
              Найти решения
            </Button>
          </Group>

          <UserSolutionsWidget userId={targetUserId} />
        </Stack>
      </Stack>
    </Container>
  );
};

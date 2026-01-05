import { useState } from "react";
import {
  Container,
  Title,
  Grid,
  Group,
  TextInput,
  Paper,
  Stack,
  Pill,
} from "@mantine/core";

import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { BranchReportWidget } from "@/widgets/analytics/branch-report/branch-report";
import { DepartmentReportWidget } from "@/widgets/analytics/department-report/department-report";
import { BranchRadarWidget } from "@/widgets/analytics/branch-radar/branchr-radar";

export const ResultsPage = () => {
  const [filters, setFilters] = useState<ReportQueryFilters>({
    startDate: "",
    endDate: "",
    branchId: undefined,
  });
  const handleBranchSelect = (branchId: number) => {
    setFilters((prev) => ({
      ...prev,
      branchId: prev.branchId === branchId ? undefined : branchId,
    }));
  };

  const clearBranchFilter = () => {
    setFilters((prev) => ({ ...prev, branchId: undefined }));
  };

  const branchListFilters: ReportQueryFilters = {
    ...filters,
    branchId: undefined, // Игнорируем выбранный ID для загрузки списка
  };

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        <Paper p="md" shadow="xs" radius="md" withBorder>
          <Stack>
            <Group justify="space-between" align="flex-end">
              <Title order={2}>Аналитика</Title>
              <Group align="flex-end">
                <TextInput
                  label="С даты"
                  type="date"
                  value={filters.startDate}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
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
              </Group>
            </Group>

            {/* Визуальное отображение активного фильтра */}
            {filters.branchId && (
              <Group>
                <Pill
                  size="lg"
                  withRemoveButton
                  onRemove={clearBranchFilter}
                  bg="blue.1"
                  c="blue.9"
                  title="Сбросить фильтр по филиалу"
                >
                  Фильтр: по филиал
                </Pill>
              </Group>
            )}
          </Stack>
        </Paper>

        <Grid gutter="lg">
          <Grid.Col span={{ base: 12, md: 6 }}>
            <BranchReportWidget
              filters={branchListFilters}
              selectedBranchId={filters.branchId}
              onBranchSelect={handleBranchSelect}
            />

            <BranchRadarWidget filters={branchListFilters} />
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 6 }}>
            <DepartmentReportWidget filters={filters} />
          </Grid.Col>
        </Grid>
      </Stack>
    </Container>
  );
};

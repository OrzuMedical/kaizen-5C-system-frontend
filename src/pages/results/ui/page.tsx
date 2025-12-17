import { useState } from "react";
import {
  Container,
  Title,
  Grid,
  Group,
  TextInput,
  Paper,
  Stack,
  Button,
} from "@mantine/core";
import { IconFilter } from "@tabler/icons-react";

import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { BranchReportWidget } from "@/widgets/analytics/branch-report/branch-report";
import { DepartmentReportWidget } from "@/widgets/analytics/department-report/department-report";
import { BranchRadarWidget } from "@/widgets/analytics/branch-radar/branchr-radar";

export const ResultsPage = () => {
  const [filters, setFilters] = useState<ReportQueryFilters>({
    startDate: "",
    endDate: "",
  });

  const handleApplyFilters = () => {
    console.log("Filters applied:", filters);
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

        <Grid gutter="lg">
          <Grid.Col span={{ base: 12, md: 6 }}>
            <BranchReportWidget filters={filters} />
            <BranchRadarWidget />
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 6 }}>
            <DepartmentReportWidget filters={filters} />
          </Grid.Col>
        </Grid>
      </Stack>
    </Container>
  );
};

import {
  Card,
  Title,
  Text,
  Table,
  Stack,
  Tooltip,
  LoadingOverlay,
  Box,
  Group,
} from "@mantine/core";
import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { useBranchReport } from "@/features/analystics/lib/hooks";

interface BranchReportWidgetProps {
  filters?: ReportQueryFilters;
  selectedBranchId?: number;
  onBranchSelect?: (branchId: number) => void;
}

export const BranchReportWidget = ({
  filters,
  selectedBranchId,
  onBranchSelect,
}: BranchReportWidgetProps) => {
  // Достаем isFetching для отслеживания фоновых обновлений
  const { data, isLoading, isFetching, isError } = useBranchReport(filters);

  if (isError && !data) return <Text c="red">Ошибка загрузки данных</Text>;

  return (
    <Card
      shadow="sm"
      padding="lg"
      radius="md"
      withBorder
      >
      {/* Overlay включается, если идет первичная загрузка (isLoading) 
        ИЛИ обновление данных при смене фильтра (isFetching) 
      */}
      <LoadingOverlay
        visible={isLoading || isFetching}
        zIndex={1000}
        overlayProps={{ radius: "sm", blur: 2 }}
      />

      <Stack>
        <Group justify="space-between" align="center">
          <Title order={4}>Отчет по филиалам</Title>
          {data && (
            <Text size="sm" c="dimmed">
              Ср. балл:{" "}
              <Text span fw={700} c="blue">
                {data.overallAverageScore}
              </Text>
            </Text>
          )}
        </Group>

        {data ? (
          <Box style={{ overflowX: "auto" }}>
            <Table striped highlightOnHover withTableBorder withColumnBorders>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Филиал</Table.Th>
                  <Table.Th style={{ textAlign: "center" }}>Тесты</Table.Th>
                  <Table.Th style={{ textAlign: "center" }}>Балл</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.branchStats.map((b) => {
                  const isActive = selectedBranchId === b.branchId;
                  // Определяем цвет балла
                  const scoreColor =
                    b.averageScore < 3
                      ? "var(--mantine-color-red-6)"
                      : b.averageScore >= 4.5
                      ? "var(--mantine-color-teal-6)"
                      : "inherit";

                  return (
                    <Table.Tr
                      key={b.branchId || b.branchName}
                      onClick={() =>
                        onBranchSelect && onBranchSelect(b.branchId)
                      }
                      bg={isActive ? "blue.1" : undefined}
                      style={{
                        cursor: "pointer",
                        transition: "background-color 0.2s",
                      }}
                    >
                      <Table.Td fw={isActive ? 700 : 400}>
                        {b.branchName}
                      </Table.Td>
                      <Table.Td style={{ textAlign: "center" }}>
                        {b.testsCompletedCount}
                      </Table.Td>
                      <Table.Td style={{ textAlign: "center" }}>
                        <Tooltip
                          label={
                            <Stack gap={2}>
                              {b.groupAverages &&
                                Object.entries(b.groupAverages).map(
                                  ([k, v]) => (
                                    <Text key={k} size="xs">
                                      {k}: <b>{v}</b>
                                    </Text>
                                  )
                                )}
                            </Stack>
                          }
                          multiline
                          color="dark"
                          withArrow
                        >
                          <span
                            style={{
                              textDecoration: "underline dotted",
                              color: scoreColor,
                              fontWeight: 600,
                            }}
                          >
                            {b.averageScore}
                          </span>
                        </Tooltip>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Box>
        ) : (
          <Box h={200} />
        )}
      </Stack>
    </Card>
  );
};

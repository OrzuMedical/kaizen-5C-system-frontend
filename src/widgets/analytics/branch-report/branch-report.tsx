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
  Popover,
  UnstyledButton,
  Paper,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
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
  const { data, isLoading, isFetching, isError } = useBranchReport(filters);
  
  // Определяем мобильное устройство (экран меньше 768px)
  const isMobile = useMediaQuery("(max-width: 48em)");

  if (isError && !data) return <Text c="red">Ошибка загрузки данных</Text>;

  // Вспомогательная функция для определения цвета балла
  const getScoreColor = (score: number) => {
    if (score < 3) return "var(--mantine-color-red-6)";
    if (score >= 4.5) return "var(--mantine-color-teal-6)";
    return "inherit";
  };

  return (
    <Card shadow="sm" padding={isMobile ? "sm" : "lg"} radius="md" withBorder>
      <LoadingOverlay
        visible={isLoading || isFetching}
        zIndex={1000}
        overlayProps={{ radius: "sm", blur: 2 }}
      />

      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Title order={isMobile ? 5 : 4}>Отчет по филиалам</Title>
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
          <Box>
            {isMobile ? (
              /* --- МОБИЛЬНЫЙ ВИД: Карточки вместо таблицы --- */
              <Stack gap="xs">
                {data.branchStats.map((b) => (
                  <Paper
                    key={b.branchId}
                    withBorder
                    p="sm"
                    radius="md"
                    onClick={() => onBranchSelect?.(b.branchId)}
                    bg={selectedBranchId === b.branchId ? "blue.0" : undefined}
                    style={{ cursor: "pointer" }}
                  >
                    <Group justify="space-between" wrap="nowrap">
                      <Box style={{ flex: 1 }}>
                        <Text fw={700} size="sm">{b.branchName}</Text>
                        <Text size="xs" c="dimmed">Тестов: {b.testsCompletedCount}</Text>
                      </Box>
                      
                      {/* Popover вместо Tooltip для мобильных (открывается по клику) */}
                      <Popover position="bottom-end" withArrow shadow="md">
                        <Popover.Target>
                          <UnstyledButton onClick={(e) => e.stopPropagation()}>
                            <Box 
                              p="xs" 
                              style={{ 
                                borderLeft: '1px solid var(--mantine-color-gray-3)',
                                textAlign: 'right',
                                minWidth: 60
                              }}
                            >
                              <Text fw={800} c={getScoreColor(b.averageScore)}>
                                {b.averageScore}
                              </Text>
                              <Text size="10px" c="dimmed">детали</Text>
                            </Box>
                          </UnstyledButton>
                        </Popover.Target>
                        <Popover.Dropdown p="xs">
                          <Stack gap={4}>
                            {b.groupAverages && Object.entries(b.groupAverages).map(([k, v]) => (
                              <Group key={k} justify="space-between" gap="xl">
                                <Text size="xs">{k}:</Text>
                                <Text size="xs" fw={700}>{v}</Text>
                              </Group>
                            ))}
                          </Stack>
                        </Popover.Dropdown>
                      </Popover>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            ) : (
              /* --- ДЕСКТОПНЫЙ ВИД: Стандартная таблица --- */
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
                    return (
                      <Table.Tr
                        key={b.branchId}
                        onClick={() => onBranchSelect?.(b.branchId)}
                        bg={isActive ? "blue.1" : undefined}
                        style={{ cursor: "pointer" }}
                      >
                        <Table.Td fw={isActive ? 700 : 400}>{b.branchName}</Table.Td>
                        <Table.Td style={{ textAlign: "center" }}>{b.testsCompletedCount}</Table.Td>
                        <Table.Td style={{ textAlign: "center" }}>
                          <Tooltip
                            label={
                              <Stack gap={2}>
                                {b.groupAverages && Object.entries(b.groupAverages).map(([k, v]) => (
                                  <Text key={k} size="xs">{k}: <b>{v}</b></Text>
                                ))}
                              </Stack>
                            }
                            multiline
                            withArrow
                          >
                            <span style={{ 
                                textDecoration: "underline dotted", 
                                color: getScoreColor(b.averageScore), 
                                fontWeight: 600 
                            }}>
                              {b.averageScore}
                            </span>
                          </Tooltip>
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            )}
          </Box>
        ) : (
          <Box h={200} />
        )}
      </Stack>
    </Card>
  );
};
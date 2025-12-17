import {
  Card,
  Title,
  Text,
  Table,
  Loader,
  Center,
  Stack,
  ScrollArea,
  Tooltip,
  Group,
  Box,
} from "@mantine/core";
import { useDepartmentReport } from "@/features/analystics/lib/hooks";
import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { useState } from "react";

export const DepartmentReportWidget = ({
  filters,
}: {
  filters?: ReportQueryFilters;
}) => {
  const { data, isLoading, isError } = useDepartmentReport(filters);
  const [openedTooltipIdx, setOpenedTooltipIdx] = useState<null | number>(null);

  if (isLoading)
    return (
      <Center style={{ height: 160 }}>
        <Loader />
      </Center>
    );

  if (isError || !data) return <Text c="red">Ошибка загрузки отчета</Text>;

  // Функция для рендера содержимого тултипа (группы вопросов)
  const renderGroupTooltip = (groups: Record<string, number>) => {
    if (!groups || Object.keys(groups).length === 0)
      return "Нет данных по группам";

    return (
      <Stack gap={4} p={4}>
        <Text
          size="xs"
          fw={700}
          style={{ borderBottom: "1px solid #ffffff50", marginBottom: 4 }}
        >
          По группам вопросов:
        </Text>
        {Object.entries(groups).map(([groupName, score]) => (
          <Group key={groupName} justify="space-between" gap="xl" wrap="nowrap">
            <Text size="xs">{groupName}</Text>
            <Text
              size="xs"
              fw={700}
              c={score >= 4 ? "teal.2" : score < 3 ? "red.2" : "white"}
            >
              {score}
            </Text>
          </Group>
        ))}
      </Stack>
    );
  };

  return (
    <Card shadow="sm">
      <Stack>
        <Title order={4}>Отчет по отделениям</Title>
        <Group justify="space-between">
          <Text size="sm">Scope: {data.scope}</Text>
          <Text size="sm" fw={700}>
            Общий ср. балл: {data.overallAverageScore}
          </Text>
        </Group>

        <ScrollArea>
          {" "}
          {/* Чуть увеличил высоту, т.к. ячейки стали выше */}
          <Table
            striped
            highlightOnHover
            withTableBorder
            withColumnBorders
            verticalSpacing="sm"
          >
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Отделение / Последний тест</Table.Th>
                <Table.Th>Средний</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.departmentStats.map((d, idx) => (
                <Table.Tr key={d.departmentName}>
                  <Table.Td>
                    <Tooltip
                      opened={openedTooltipIdx === idx}
                      onClick={() =>
                        openedTooltipIdx === idx
                          ? setOpenedTooltipIdx(null)
                          : setOpenedTooltipIdx(idx)
                      }
                      label={renderGroupTooltip(d.groupAverages)}
                      multiline
                      withArrow
                      transitionProps={{ transition: "pop-bottom-left" }}
                    >
                      <Box
                        component="span"
                        fw={600}
                        style={{
                          cursor: "pointer",
                          textDecoration: "underline dotted",
                        }}
                      >
                        {d.departmentName}
                      </Box>
                    </Tooltip>
                    {/* Добавленные данные: Кто и когда */}
                    <Box mt={4}>
                      <Text size="xs" c="dimmed" lh={1.3}>
                        👤 {d.lastUserName}
                      </Text>
                      <Text size="xs" c="dimmed" lh={1.3}>
                        📅{" "}
                        {d.lastTestDate
                          ? new Date(d.lastTestDate).toLocaleDateString("ru-RU")
                          : "-"}
                      </Text>
                    </Box>
                  </Table.Td>

                  <Table.Td>
                    <Text
                      fw={700}
                      size="sm"
                      c={
                        d.averageScore < 3
                          ? "red"
                          : d.averageScore >= 4.5
                          ? "teal"
                          : undefined
                      }
                    >
                      {d.averageScore}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </ScrollArea>

        {/* Секция ошибок */}
        <div>
          <Title order={5} mt="md">
            Топ частых ошибок
          </Title>
          {data.frequentErrors.length === 0 ? (
            <Text size="sm" c="dimmed">
              Нет данных
            </Text>
          ) : (
            <Stack gap="xs" mt="xs">
              {data.frequentErrors.map((e) => (
                <Group key={e.questionText} align="flex-start" wrap="nowrap">
                  <Text size="sm" c="red" style={{ minWidth: 20 }}>
                    •
                  </Text>
                  <Text size="sm">
                    {e.questionText}{" "}
                    <Text span c="dimmed" size="xs">
                      ({e.incorrectCount} ошибок)
                    </Text>
                  </Text>
                </Group>
              ))}
            </Stack>
          )}
        </div>

        {/* Секция AI */}
        <div>
          <Title order={5} mt="md">
            Рекомендации (AI)
          </Title>
          <Card withBorder radius="md" p="xs" bg="gray.0">
            <Text size="sm" style={{ whiteSpace: "pre-wrap" }}>
              {data.adminRecommendations}
            </Text>
          </Card>
        </div>
      </Stack>
    </Card>
  );
};

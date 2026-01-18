import {
  Card,
  Title,
  Text,
  Table,
  Stack,
  ScrollArea,
  Tooltip,
  Group,
  Box,
  LoadingOverlay,
  Badge,
  ThemeIcon
} from "@mantine/core";
import { IconX } from "@tabler/icons-react"; 
import { useDepartmentReport } from "@/features/analystics/lib/hooks";
import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { useState } from "react";

export const DepartmentReportWidget = ({
  filters,
}: {
  filters?: ReportQueryFilters;
}) => {
  const { data, isLoading, isFetching, isError } = useDepartmentReport(filters);
  const [openedTooltipIdx, setOpenedTooltipIdx] = useState<null | number>(null);

  if (isError && !data) return <Text c="red">Ошибка загрузки отчета</Text>;

  const renderGroupTooltip = (groups: Record<string, number>) => {
    if (!groups || Object.keys(groups).length === 0) return "Нет данных";
    return (
      <Stack gap={4} p={4}>
        <Text size="xs" fw={700} td="underline" mb={4}>По группам вопросов:</Text>
        {Object.entries(groups).map(([groupName, score]) => (
          <Group key={groupName} justify="space-between" gap="xl" wrap="nowrap">
            <Text size="xs">{groupName}</Text>
            <Badge 
              size="xs" 
              variant="light" 
              color={score >= 4 ? "teal" : score < 3 ? "red" : "gray"}
            >
              {score}
            </Badge>
          </Group>
        ))}
      </Stack>
    );
  };

  return (
    <Card shadow="sm" radius="md" withBorder style={{ height: '100%', minHeight: 500, display: 'flex', flexDirection: 'column' }}>
       {/* Лоадер: показываем если это первая загрузка (isLoading) 
          или фоновое обновление (isFetching) 
       */}
       <LoadingOverlay 
         visible={isLoading || isFetching} 
         zIndex={1000} 
         overlayProps={{ blur: 2 }} 
       />

      {/* ДОБАВЛЕНО: opacity. 
         Контент становится полупрозрачным при обновлении фильтров.
         Это дает мгновенный визуальный отклик пользователю.
      */}
      <Stack 
        gap="lg" 
        style={{ 
          flex: 1, 
          transition: 'opacity 0.2s ease', 
          opacity: isFetching ? 0.5 : 1 
        }}
      >
        {/* Заголовок */}
        <div>
          <Group justify="space-between" align="center" mb="xs">
            <Title order={4}>Отчет по отделениям</Title>
            {data && (
                <Badge size="lg" variant="dot" color={+data.overallAverageScore >= 4 ? 'teal' : 'yellow'}>
                    Общий ср. балл: {data.overallAverageScore}
                </Badge>
            )}
          </Group>
          {data && <Text size="xs" c="dimmed">Scope: {data.scope}</Text>}
        </div>

        {/* Таблица со скроллом */}
        <ScrollArea h={350} type="auto" offsetScrollbars>
          {data ? (
            <Table stickyHeader striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                <Table.Tr>
                    <Table.Th>Отделение / Инфо</Table.Th>
                    <Table.Th style={{ textAlign: 'right' }}>Балл</Table.Th>
                </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                {data.departmentStats.length > 0 ? (
                  data.departmentStats.map((d, idx) => (
                      // ИСПРАВЛЕНО: Добавляем индекс в ключ, чтобы React точно перерисовал список
                      <Table.Tr key={`${d.departmentName}-${idx}`}>
                      <Table.Td>
                          <Group gap="xs" align="center" mb={4}>
                              <Tooltip
                                  opened={openedTooltipIdx === idx}
                                  onClick={() => setOpenedTooltipIdx(openedTooltipIdx === idx ? null : idx)}
                                  label={renderGroupTooltip(d.groupAverages)}
                                  multiline
                                  withArrow
                                  position="right"
                              >
                              <Text fw={600} style={{ cursor: "pointer", borderBottom: '1px dashed gray' }}>
                                  {d.departmentName}
                              </Text>
                              </Tooltip>
                          </Group>
                          
                          <Group gap="xs">
                              <Text size="xs" c="dimmed">👤 {d.lastUserName}</Text>
                              <Text size="xs" c="dimmed">•</Text>
                              <Text size="xs" c="dimmed">
                                  📅 {d.lastTestDate ? new Date(d.lastTestDate).toLocaleDateString("ru-RU") : "-"}
                              </Text>
                          </Group>
                      </Table.Td>

                      <Table.Td style={{ textAlign: 'right', verticalAlign: 'top' }}>
                          <Text
                          fw={800}
                          size="md"
                          c={d.averageScore < 3 ? "red.7" : d.averageScore >= 4.5 ? "teal.7" : "dark"}
                          >
                          {d.averageScore}
                          </Text>
                      </Table.Td>
                      </Table.Tr>
                  ))
                ) : (
                  // Если фильтр вернул пустой список
                  <Table.Tr>
                    <Table.Td colSpan={2}>
                      <Text c="dimmed" ta="center" py="xl">Нет данных за выбранный период</Text>
                    </Table.Td>
                  </Table.Tr>
                )}
                </Table.Tbody>
            </Table>
          ) : (
            <Box h={200} />
          )}
        </ScrollArea>

        {/* Секция с подсказками внизу */}
        {data && (
            <Box mt="auto">
                {/* Ошибки */}
                <Card withBorder radius="md" p="sm" bg="red.0" mb="sm">
                    <Title order={5} mb="xs" c="red.9">⚠️ Топ частых ошибок</Title>
                    {data.frequentErrors.length === 0 ? (
                        <Text size="sm" c="dimmed">Ошибок не обнаружено</Text>
                    ) : (
                        <Stack gap="xs">
                        {data.frequentErrors.slice(0, 3).map((e, i) => (
                            <Group key={`${e.questionText}-${i}`} align="flex-start" wrap="nowrap">
                            <ThemeIcon color="red" variant="light" size="xs" radius="xl" mt={4}>
                                <IconX size={10} />
                            </ThemeIcon>
                            <Box>
                                <Text size="sm" lh={1.2}>{e.questionText}</Text>
                                <Text size="xs" c="dimmed">{e.incorrectCount} раз(а)</Text>
                            </Box>
                            </Group>
                        ))}
                        </Stack>
                    )}
                </Card>

                {/* AI Рекомендации */}
                <Card withBorder radius="md" p="sm" bg="blue.0">
                    <Title order={5} mb="xs" c="blue.9">🤖 Рекомендации AI</Title>
                    <Text size="sm" style={{ whiteSpace: "pre-wrap" }} lh={1.4}>
                        {data.adminRecommendations || "Нет достаточных данных для анализа."}
                    </Text>
                </Card>
            </Box>
        )}
      </Stack>
    </Card>
  );
};
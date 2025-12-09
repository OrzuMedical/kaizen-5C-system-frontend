import {
  Card,
  Title,
  Text,
  Table,
  Loader,
  Center,
  Stack,
  ScrollArea,
} from "@mantine/core";
import { useDepartmentReport } from "@/features/analystics/lib/hooks";
import type { ReportQueryFilters } from "@/entities/analytics/model/types";

export const DepartmentReportWidget = ({
  filters,
}: {
  filters?: ReportQueryFilters;
}) => {
  const { data, isLoading, isError } = useDepartmentReport(filters);

  if (isLoading)
    return (
      <Center style={{ height: 160 }}>
        <Loader />
      </Center>
    );

  if (isError || !data) return <Text color="red">Ошибка загрузки отчета</Text>;

  console.log(data)

  return (
    <Card shadow="sm">
      <Stack>
        <Title order={4}>Отчет по отделениям</Title>
        <Text size="sm">Scope: {data.scope}</Text>
        <Text size="sm">Средний балл: {data.overallAverageScore}</Text>

        <ScrollArea style={{ maxHeight: 240 }}>
          <Table striped highlightOnHover withTableBorder withColumnBorders>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Отделение</Table.Th>
                <Table.Th>Пройдено тестов</Table.Th>
                <Table.Th>Средний</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.departmentStats.map((d) => (
                <Table.Tr key={d.departmentName}>
                  <Table.Th>{d.departmentName}</Table.Th>
                  <Table.Th>{d.testsCompletedCount}</Table.Th>
                  <Table.Th>{d.averageScore}</Table.Th>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </ScrollArea>

        <div>
          <Title order={5}>Топ частых ошибок</Title>
          {data.frequentErrors.length === 0 ? (
            <Text>Нет данных</Text>
          ) : (
            data.frequentErrors.map((e) => (
              <Text key={e.questionText}>
                • {e.questionText} — {e.incorrectCount}
              </Text>
            ))
          )}
        </div>

        <div>
          <Title order={5}>Рекомендации (AI)</Title>
          <Text size="sm" style={{ whiteSpace: "pre-wrap" }}>
            {data.adminRecommendations}
          </Text>
        </div>
      </Stack>
    </Card>
  );
};

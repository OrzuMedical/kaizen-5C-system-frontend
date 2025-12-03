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

  return (
    <Card shadow="sm">
      <Stack>
        <Title order={4}>Отчет по отделениям</Title>
        <Text size="sm">Scope: {data.scope}</Text>
        <Text size="sm">Средний балл: {data.overallAverageScore}%</Text>

        <ScrollArea style={{ maxHeight: 240 }}>
          <Table striped highlightOnHover>
            <thead>
              <tr>
                <th>Отделение</th>
                <th>Пройдено тестов</th>
                <th>Средний %</th>
              </tr>
            </thead>
            <tbody>
              {data.departmentStats.map((d) => (
                <tr key={d.departmentName}>
                  <td>{d.departmentName}</td>
                  <td>{d.testsCompletedCount}</td>
                  <td>{d.averageScorePercent}%</td>
                </tr>
              ))}
            </tbody>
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

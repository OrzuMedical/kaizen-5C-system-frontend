import { Card, Title, Text, Table, Loader, Center, Stack } from "@mantine/core";
import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { useBranchReport } from "@/features/analystics/lib/hooks";

export const BranchReportWidget = ({
  filters,
}: {
  filters?: ReportQueryFilters;
}) => {
  const { data, isLoading, isError } = useBranchReport(filters);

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
        <Title order={4}>Отчет по филиалам</Title>
        <Text size="sm">Средний балл: {data.overallAverageScore}%</Text>

        <Table striped highlightOnHover>
          <thead>
            <tr>
              <th>Филиал</th>
              <th>Пройдено тестов</th>
              <th>Средний %</th>
            </tr>
          </thead>
          <tbody>
            {data.branchStats.map((b) => (
              <tr key={b.branchName}>
                <td>{b.branchName}</td>
                <td>{b.testsCompletedCount}</td>
                <td>{b.averageScorePercent}%</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Stack>
    </Card>
  );
};

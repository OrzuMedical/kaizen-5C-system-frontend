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
        <Text size="sm">Средний балл: {data.overallAverageScore}</Text>

        <Table striped highlightOnHover withTableBorder withColumnBorders>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Филиал</Table.Th>
              <Table.Th>Пройдено тестов</Table.Th>
              <Table.Th>Средний</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data.branchStats.map((b) => (
              <Table.Tr key={b.branchName}>
                <Table.Td>{b.branchName}</Table.Td>
                <Table.Td>{b.testsCompletedCount}</Table.Td>
                <Table.Td>{b.averageScore}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Stack>
    </Card>
  );
};

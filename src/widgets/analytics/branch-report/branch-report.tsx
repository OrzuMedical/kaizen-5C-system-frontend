import { 
  Card, 
  Title, 
  Text, 
  Table, 
  Loader, 
  Center, 
  Stack, 
  Tooltip, 
} from "@mantine/core";
import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { useBranchReport } from "@/features/analystics/lib/hooks";

interface BranchReportWidgetProps {
  filters?: ReportQueryFilters; // Сюда придут фильтры БЕЗ branchId
  selectedBranchId?: number;    // ID для подсветки активной строки
  onBranchSelect?: (branchId: number) => void;
}

export const BranchReportWidget = ({
  filters,
  selectedBranchId,
  onBranchSelect,
}: BranchReportWidgetProps) => {
  // Хук загрузит ВСЕ филиалы, так как в filters нет branchId
  const { data, isLoading, isError } = useBranchReport(filters);

  if (isLoading) return <Center h={160}><Loader /></Center>;
  if (isError || !data) return <Text c="red">Ошибка загрузки</Text>;

  return (
    <Card shadow="sm">
      <Stack>
        <Title order={4}>Отчет по филиалам</Title>
        <Text size="sm">Средний балл (Всего): {data.overallAverageScore}</Text>

        <Table striped highlightOnHover withTableBorder withColumnBorders>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Филиал</Table.Th>
              <Table.Th>Тесты</Table.Th>
              <Table.Th>Балл</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {data.branchStats.map((b) => {
              // Проверяем, совпадает ли ID с выбранным для подсветки
              // (Предполагается, что в b.branchId вы уже добавили ID на бэке, как обсуждали ранее)
              const isActive = selectedBranchId === b.branchId; 

              return (
                <Table.Tr 
                  key={b.branchId} 
                  onClick={() => onBranchSelect && onBranchSelect(b.branchId)}
                  // Если активен - красим в синий, иначе стандартный ховер
                  bg={isActive ? 'blue.1' : undefined}
                  style={{ cursor: 'pointer', transition: '0.2s' }}
                >
                  <Table.Td fw={isActive ? 700 : 400}>
                    {b.branchName}
                  </Table.Td>
                  <Table.Td>{b.testsCompletedCount}</Table.Td>
                  <Table.Td>
                    <Tooltip
                      label={
                         /* Ваш тултип с группами */
                         <Stack gap={4}>
                            {b.groupAverages && Object.entries(b.groupAverages).map(([k, v]) => (
                                <Text key={k} size="xs">{k}: {v}</Text>
                            ))}
                         </Stack>
                      }
                    >
                      <span style={{ textDecoration: 'underline dotted' }}>
                        {b.averageScore}
                      </span>
                    </Tooltip>
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Stack>
    </Card>
  );
};
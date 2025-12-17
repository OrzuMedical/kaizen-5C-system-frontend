import { useMemo } from 'react';
import { Card, Title, Text, Loader, Center, Stack } from "@mantine/core";
import { RadarChart } from '@mantine/charts';
import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { useBranchReport } from "@/features/analystics/lib/hooks";

// Массив цветов для отрисовки разных филиалов (можно расширить)
const COLORS = ['blue.4', 'teal.4', 'violet.4', 'orange.4', 'red.4'];

export const BranchRadarWidget = ({
  filters,
}: {
  filters?: ReportQueryFilters;
}) => {
  const { data, isLoading, isError } = useBranchReport(filters);

  // Преобразуем данные под формат Mantine RadarChart
  const { chartData, series } = useMemo(() => {
    if (!data || !data.branchStats.length) return { chartData: [], series: [] };

    // 1. Получаем список категорий (1С, 2С...) из первого филиала
    // Предполагаем, что ключи у всех одинаковые
    const firstBranch = data.branchStats[0];
    const categories = Object.keys(firstBranch.groupAverages || {});

    // 2. Формируем массив данных для графика
    // Формат: [{ category: '1С...', 'Зангиота': 4.9, 'Другой': 3.5 }, ...]
    const transformedData = categories.map((categoryKey) => {
      const dataPoint: Record<string, string | number> = { category: categoryKey };

      data.branchStats.forEach((branch) => {
        // Добавляем оценку филиала в этот объект
        // Используем branchName как ключ для значения
        if (branch.groupAverages) {
            dataPoint[branch.branchName] = branch.groupAverages[categoryKey];
        }
      });

      return dataPoint;
    });

    // 3. Формируем серии (какой филиал каким цветом рисовать)
    const chartSeries = data.branchStats.map((branch, index) => ({
      name: branch.branchName,
      color: COLORS[index % COLORS.length], // Цикличный выбор цвета
      opacity: 0.2,
    }));

    return { chartData: transformedData, series: chartSeries };
  }, [data]);

  if (isLoading)
    return (
      <Center style={{ height: 300 }}>
        <Loader />
      </Center>
    );

  if (isError || !data) return <Text c="red">Ошибка загрузки графика</Text>;

  return (
    <Card shadow="sm" padding="lg">
      <Stack>
        <Title order={4}>Анализ 5S по категориям</Title>
        
        {chartData.length > 0 ? (
          <RadarChart
            h={350}
            data={chartData}
            dataKey="category"
            withDots
            withPolarAngleAxis
            withPolarGrid
            withPolarRadiusAxis
            withTooltip
            // Важно: фиксируем шкалу от 0 до 5
            polarRadiusAxisProps={{ angle: 30, domain: [0, 5] }} 
            series={series}
            withLegend
          />
        ) : (
          <Center h={200}>
            <Text c="dimmed">Нет данных для отображения</Text>
          </Center>
        )}
      </Stack>
    </Card>
  );
};
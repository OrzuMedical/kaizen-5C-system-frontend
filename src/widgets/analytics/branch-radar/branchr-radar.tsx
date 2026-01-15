import { useMemo } from 'react';
import { Card, Title, Text, Stack, Center, LoadingOverlay } from "@mantine/core";
import { RadarChart } from '@mantine/charts';
import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { useBranchReport } from "@/features/analystics/lib/hooks";

const COLORS = ['blue.6', 'teal.6', 'violet.6', 'orange.6', 'red.6'];

export const BranchRadarWidget = ({
  filters,
}: {
  filters?: ReportQueryFilters;
}) => {
  const { data, isLoading, isFetching, isError } = useBranchReport(filters);

  const { chartData, series } = useMemo(() => {
    if (!data || !data.branchStats.length) return { chartData: [], series: [] };

    const firstBranch = data.branchStats[0];
    const categories = Object.keys(firstBranch.groupAverages || {});

    // Формируем данные
    const transformedData = categories.map((categoryKey) => {
      const dataPoint: Record<string, string | number> = { category: categoryKey };
      data.branchStats.forEach((branch) => {
        if (branch.groupAverages) {
            // Используем имя филиала как ключ
            dataPoint[branch.branchName] = branch.groupAverages[categoryKey];
        }
      });
      return dataPoint;
    });

    // Формируем серии (легенду и цвета)
    const chartSeries = data.branchStats.map((branch, index) => ({
      name: branch.branchName,
      color: COLORS[index % COLORS.length],
      opacity: 0.1, 
      strokeWidth: 2,
    }));

    return { chartData: transformedData, series: chartSeries };
  }, [data]);

  if (isError && !data) return <Text c="red">Ошибка загрузки графика</Text>;

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder mt="lg" style={{ position: 'relative' }}>
      <LoadingOverlay 
        visible={isLoading || isFetching} 
        zIndex={1000} 
        overlayProps={{ blur: 2 }} 
      />
      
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
            polarRadiusAxisProps={{ angle: 30, domain: [0, 5] }} 
            series={series}
            withLegend
          />
        ) : (
          <Center h={350}>
            {!isLoading && <Text c="dimmed">Нет данных для отображения</Text>}
          </Center>
        )}
      </Stack>
    </Card>
  );
};
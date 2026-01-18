import { useMemo, useState, useEffect } from 'react';
import { 
  Card, 
  Title, 
  Text, 
  Stack, 
  Center, 
  LoadingOverlay, 
  MultiSelect, 
  Group,
  ColorSwatch,
} from "@mantine/core";
import { RadarChart } from '@mantine/charts';
import type { ReportQueryFilters } from "@/entities/analytics/model/types";
import { useBranchReport } from "@/features/analystics/lib/hooks";

// Фиксированный набор цветов
const COLORS = ['blue.6', 'teal.6', 'violet.6', 'orange.6', 'red.6', 'cyan.6', 'grape.6'];

export const BranchRadarWidget = ({
  filters,
}: {
  filters?: ReportQueryFilters;
}) => {
  const { data, isLoading, isFetching, isError } = useBranchReport(filters);
  
  // Состояние для выбранных филиалов
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);

  // При первой загрузке данных автоматически выбираем ВСЕ филиалы
  useEffect(() => {
    if (data?.branchStats) {
      setSelectedBranches(data.branchStats.map(b => b.branchName));
    }
  }, [data]);

  const { chartData, series, selectOptions } = useMemo(() => {
    if (!data || !data.branchStats.length) {
      return { chartData: [], series: [], selectOptions: [] };
    }

    // 1. Создаем опции для селекта и карту цветов
    // Мы привязываем цвет к индексу в исходном массиве, чтобы он не "прыгал" при скрытии
    const options = data.branchStats.map((branch, index) => {
      const color = COLORS[index % COLORS.length];
      return {
        value: branch.branchName,
        label: branch.branchName,
        color: color // Сохраняем цвет для использования в рендере опций (по желанию)
      };
    });

    // 2. Определяем категории (оси радара)
    const firstBranch = data.branchStats[0];
    const categories = Object.keys(firstBranch.groupAverages || {});

    // 3. Формируем данные для графика (ось категорий)
    const transformedData = categories.map((categoryKey) => {
      const dataPoint: Record<string, string | number> = { category: categoryKey };
      
      data.branchStats.forEach((branch) => {
        // Добавляем данные только если филиал выбран
        if (selectedBranches.includes(branch.branchName) && branch.groupAverages) {
            dataPoint[branch.branchName] = branch.groupAverages[categoryKey];
        }
      });
      return dataPoint;
    });

    // 4. Формируем серии, фильтруя только выбранные
    const chartSeries = data.branchStats
      .filter(branch => selectedBranches.includes(branch.branchName))
      .map((branch) => {
        // Находим исходный индекс, чтобы цвет был стабильным
        const originalIndex = data.branchStats.findIndex(b => b.branchName === branch.branchName);
        
        return {
          name: branch.branchName,
          color: COLORS[originalIndex % COLORS.length], // Используем стабильный цвет
          opacity: 0.1, 
          strokeWidth: 2,
        };
      });

    return { chartData: transformedData, series: chartSeries, selectOptions: options };
  }, [data, selectedBranches]);

  if (isError && !data) return <Text c="red">Ошибка загрузки графика</Text>;

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder mt="lg" style={{ position: 'relative', overflow: 'visible' }}>
      <LoadingOverlay 
        visible={isLoading || isFetching} 
        zIndex={1000} 
        overlayProps={{ blur: 2 }} 
      />
      
      <Stack gap="md">
        <Group justify="space-between" align="center">
          <Title order={4}>Анализ 5S по категориям</Title>
        </Group>

        {/* Компонент выбора филиалов */}
        <MultiSelect
          data={selectOptions}
          value={selectedBranches}
          onChange={setSelectedBranches}
          label="Сравнение филиалов"
          placeholder="Выберите филиалы для сравнения"
          searchable
          nothingFoundMessage="Филиал не найден"
          hidePickedOptions
          clearable
          maxValues={5} // Опционально: ограничить макс. кол-во для читаемости
          renderOption={({ option, checked }) => {
            // Кастомный рендер опции с цветовым кружком
            const optData = selectOptions.find(o => o.value === option.value);
            return (
                <Group flex="1" gap="xs">
                  <ColorSwatch color={`var(--mantine-color-${optData?.color})`} size={16} />
                  <Text size="sm">{option.label}</Text>
                  {checked && <Text size="xs" c="dimmed" ml="auto">Выбрано</Text>}
                </Group>
            );
          }}
        />
        
        {chartData.length > 0 && selectedBranches.length > 0 ? (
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
            {!isLoading && (
              <Text c="dimmed">
                {selectedBranches.length === 0 
                  ? "Выберите хотя бы один филиал" 
                  : "Нет данных для отображения"}
              </Text>
            )}
          </Center>
        )}
      </Stack>
    </Card>
  );
};
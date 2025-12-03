import { Group, Select, TextInput, rem } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import React from 'react';

interface TestControlsProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
}

export const TestControls: React.FC<TestControlsProps> = ({
  searchTerm,
  onSearchChange,
  sortBy,
  onSortChange,
}) => {
  const sortData = [
    { value: 'date_desc', label: 'Дата Создания (Новые)' },
    { value: 'date_asc', label: 'Дата Создания (Старые)' },
    { value: 'questions_desc', label: 'Кол-во Вопросов (Больше)' },
    { value: 'questions_asc', label: 'Кол-во Вопросов (Меньше)' },
    { value: 'name_asc', label: 'Название (А-Я)' },
  ];

  return (
    <Group justify="space-between" mb="lg">
      <TextInput
        placeholder="Найти тест по названию..."
        value={searchTerm}
        onChange={(event) => onSearchChange(event.currentTarget.value)}
        leftSection={<IconSearch style={{ width: rem(16), height: rem(16) }} />}
        style={{ flexGrow: 1, maxWidth: 500 }}
      />
      <Select
        label="Сортировать по:"
        data={sortData}
        value={sortBy}
        onChange={(value) => value && onSortChange(value)}
        allowDeselect={false}
        w={200}
      />
    </Group>
  );
};
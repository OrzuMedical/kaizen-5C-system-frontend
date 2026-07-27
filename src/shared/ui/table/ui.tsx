import {
  ActionIcon,
  Group,
  Paper,
  rem,
  Table,
  Tooltip,
  Text,
  Center,
} from "@mantine/core";
import {
  IconArrowsSort,
  IconPencil,
  IconSortAscending,
  IconSortDescending,
  IconTrash,
} from "@tabler/icons-react";
import React, { useMemo } from "react";
import type { ColumnDefinition, OTableAction } from "./types";

interface OTableProps<T extends { id: number | string }> {
  data: T[];
  columns: ColumnDefinition<T>[];
  noDataMessage?: string;
  sortBy: string;
  searchTerms?: string;
  searchKey?: keyof T | (keyof T)[];
  actions?: OTableAction<T>[]; // Сделали опциональным, чтобы не ломалось, если actions нет
  onSortChange: (newSortBy: string) => void;
}

const getSortIcon = (keyName: string, sortBy: string) => {
  const [key, direction] = sortBy.split("_");
  if (key !== keyName) {
    return <IconArrowsSort style={{ width: rem(16), height: rem(16) }} />;
  }
  return direction === "asc" ? (
    <IconSortAscending style={{ width: rem(16), height: rem(16) }} />
  ) : (
    <IconSortDescending style={{ width: rem(16), height: rem(16) }} />
  );
};

// Функция для определения цвета кнопки действия
const getActionColor = (type: string) => {
  switch (type) {
    case "edit":
      return "blue";
    case "delete":
      return "red";
    default:
      return "gray"; // Для custom действий (например, "Подробнее") нейтральный цвет
  }
};

export const OTable = <T extends { id: number | string }>({
  data,
  columns,
  noDataMessage = "Нет данных для отображения",
  sortBy,
  searchTerms,
  searchKey,
  actions = [], // Значение по умолчанию
  onSortChange,
}: OTableProps<T>) => {
  
  const sortedAndFilteredData = useMemo(() => {
    let filtered = data;

    // 1. Фильтрация
    if (searchTerms && searchTerms.trim()) {
      const term = searchTerms.toLowerCase().trim();

      const keysToSearch = (
        Array.isArray(searchKey) ? searchKey : [searchKey]
      ).filter(Boolean) as (keyof T)[];

      filtered = filtered.filter((item) => {
        return keysToSearch.some((key) => {
          const value = item[key];
          if (typeof value === "string") {
            return value.toLowerCase().includes(term);
          }
          // Можно добавить поиск по числам, если нужно
          if (typeof value === "number") {
             return value.toString().includes(term);
          }
          return false;
        });
      });
    }

    // 2. Сортировка
    const [key, direction] = sortBy.split("_");
    const isAsc = direction === "asc";
    const sortKey = key as keyof T;

    const dataToSort = [...filtered];

    dataToSort.sort((a, b) => {
      let aValue: any = a[sortKey];
      let bValue: any = b[sortKey];

      // Обработка дат (предполагаем формат DD.MM.YYYY или ISO)
      if (
        sortKey === "registrationDate" || 
        sortKey === "completedAt" ||
        (typeof aValue === "string" && aValue.match(/^\d{2}\.\d{2}\.\d{4}$/))
      ) {
        try {
            // Если у вас есть утилита parseDate, используйте её. 
            // Если это ISO строка, можно просто new Date()
            const dateA = new Date(aValue).getTime(); 
            const dateB = new Date(bValue).getTime();
            
            // Проверка на валидность даты
            if (!isNaN(dateA) && !isNaN(dateB)) {
                aValue = dateA;
                bValue = dateB;
            }
        } catch (e) {
            console.warn("Date parsing error", e);
        }
      }

      if (aValue < bValue) return isAsc ? -1 : 1;
      if (aValue > bValue) return isAsc ? 1 : -1;
      return 0;
    });

    return dataToSort;
  }, [data, searchTerms, sortBy, searchKey]);

  const handleHeaderClick = (keyName: keyof T | "actions") => {
    const column = columns.find((c) => c.key === keyName);
    if (!column || !column.sortable) return;

    const key = keyName as string;
    const [currentKey, currentDirection] = sortBy.split("_");
    let newDirection = "asc";

    if (currentKey === key) {
      newDirection = currentDirection === "asc" ? "desc" : "asc";
    } else {
        // Для дат часто удобнее сразу desc, но это опционально
        newDirection = "asc";
    }
    onSortChange(`${key}_${newDirection}`);
  };

  const rows = sortedAndFilteredData.map((row) => (
    <Table.Tr key={row.id}>
      {columns.map((col) => (
        <Table.Td
          key={col.key as string}
          style={{
            textAlign: col.numeric ? "right" : "left",
            fontWeight: col.key === columns[0].key ? 600 : "normal",
          }}
          c={col.key === "registrationDate" || col.key === "completedAt" ? "dimmed" : undefined}
        >
          {col.render ? (
            col.render(row)
          ) : col.key === "actions" ? (
            <Group gap="xs" wrap="nowrap" justify="flex-end">
              {actions
                .filter((action) => action.isVisible?.(row) ?? true)
                .map((action, index) => (
                <Tooltip
                  key={index}
                  label={action.label || (action.type === "edit" ? "Редактировать" : "Удалить")}
                  withArrow
                >
                  <ActionIcon
                    variant="light"
                    color={getActionColor(action.type)}
                    onClick={(e) => {
                        e.stopPropagation(); // Чтобы клик не триггерил row click, если он есть
                        action.onClick(row);
                    }}
                    size="md"
                  >
                    {/* ⭐️ ГЛАВНОЕ ИСПРАВЛЕНИЕ ЗДЕСЬ ⭐️ */}
                    {action.icon ? (
                      action.icon
                    ) : action.type === "edit" ? (
                      <IconPencil style={{ width: rem(18), height: rem(18) }} />
                    ) : (
                      <IconTrash style={{ width: rem(18), height: rem(18) }} />
                    )}
                  </ActionIcon>
                </Tooltip>
                ))}
            </Group>
          ) : (
            (row[col.key as keyof T] as React.ReactNode)
          )}
        </Table.Td>
      ))}
    </Table.Tr>
  ));

  return (
    <Paper shadow="sm" radius="md" withBorder>
      <Table verticalSpacing="md" striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            {columns.map((col) => (
              <Table.Th
                key={col.key as string}
                onClick={() => handleHeaderClick(col.key)}
                style={{
                  cursor: col.sortable ? "pointer" : "default",
                  textAlign: col.numeric ? "right" : "left",
                  userSelect: 'none'
                }}
              >
                <Group
                  gap={4}
                  wrap="nowrap"
                  justify={col.numeric ? "flex-end" : "flex-start"}
                >
                  <Text fw={600} size="sm">
                    {col.label}
                  </Text>
                  {col.sortable && getSortIcon(col.key as string, sortBy)}
                </Group>
              </Table.Th>
            ))}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.length > 0 ? (
            rows
          ) : (
            <Table.Tr>
              <Table.Td
                colSpan={columns.length}
                style={{ height: rem(100) }}
              >
                <Center h="100%">
                    <Text c="dimmed">
                    {searchTerms
                        ? "Нет результатов, соответствующих поиску."
                        : noDataMessage}
                    </Text>
                </Center>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Paper>
  );
};

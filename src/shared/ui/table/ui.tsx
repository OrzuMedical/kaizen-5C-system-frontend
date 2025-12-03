// shared/ui/OTable/ui.tsx (Исправленный код)

import {
  ActionIcon,
  Group,
  Paper,
  rem,
  Table,
  Tooltip,
  Text,
} from "@mantine/core";
import {
  IconArrowsSort,
  IconPencil,
  IconSortAscending,
  IconSortDescending,
  IconTrash,
} from "@tabler/icons-react";
import React, { useMemo } from "react"; // ⭐️ Импортируем useEffect
import type { ColumnDefinition, OTableAction } from "./types";
import { parseDate } from "@/shared/helpers/data";

interface OTableProps<T extends { id: number | string }> {
  data: T[];
  columns: ColumnDefinition<T>[];
  noDataMessage?: string;
  sortBy: string;
  searchTerms?: string;
  searchKey?: keyof T | (keyof T)[];
  actions: OTableAction<T>[];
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

export const OTable = <T extends { id: number | string }>({
  data,
  columns,
  noDataMessage = "Нет данных для отображения",
  sortBy,
  searchTerms,
  searchKey,
  actions,
  onSortChange,
}: OTableProps<T>) => {
  const sortedAndFilteredData = useMemo(() => {
    let filtered = data;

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
          return false;
        });
      });
    }

    const [key, direction] = sortBy.split("_");
    const isAsc = direction === "asc";
    const sortKey = key as keyof T;

    const dataToSort = [...filtered];

    dataToSort.sort((a, b) => {
      let aValue: any = a[sortKey];
      let bValue: any = b[sortKey];

      if (
        sortKey === "registrationDate" ||
        (typeof aValue === "string" && aValue.match(/^\d{2}\.\d{2}\.\d{4}$/))
      ) {
        // ... (логика парсинга дат)
        // Для демонстрации исправления оставим логику как есть, предполагая, что parseDate стабилен
        aValue = parseDate(aValue).getTime();
        bValue = parseDate(bValue).getTime();
      }

      // ... (сравнение)
      if (aValue < bValue) return isAsc ? -1 : 1;
      if (aValue > bValue) return isAsc ? 1 : -1;
      return 0;
    });

    return dataToSort; // ⭐️ Возвращаем новый массив
  }, [data, searchTerms, sortBy, searchKey]);

  // --- Обработчик клика по заголовку (Остается без изменений) ---
  const handleHeaderClick = (keyName: keyof T | "actions") => {
    const column = columns.find((c) => c.key === keyName);
    if (!column || !column.sortable) return;

    const key = keyName as string;
    const [currentKey, currentDirection] = sortBy.split("_");
    let newDirection = "asc";

    if (currentKey === key) {
      newDirection = currentDirection === "asc" ? "desc" : "asc";
    } else {
      newDirection = key === "registrationDate" ? "desc" : "asc";
    }
    // Этот вызов происходит только по клику (в обработчике события), что безопасно.
    onSortChange(`${key}_${newDirection}`);
  };

  // ... (rows генерация остается без изменений)
  const rows = sortedAndFilteredData.map((row) => (
    <Table.Tr key={row.id}>
      {columns.map((col) => (
        <Table.Td
          key={col.key as string}
          style={{
            textAlign: col.numeric ? "right" : "left",
            fontWeight: col.key === columns[0].key ? 600 : "normal",
          }}
          c={col.key === "registrationDate" ? "dimmed" : undefined}
        >
          {col.render ? (
            col.render(row)
          ) : col.key === "actions" ? (
            <Group gap="xs" wrap="nowrap">
              {actions.map((action, index) => (
                <Tooltip
                  key={index}
                  label={action.type === "edit" ? "Редактировать" : "Удалить"}
                >
                  <ActionIcon
                    variant="light"
                    color={action.type === "edit" ? "blue" : "red"}
                    // ⭐️ onClick — это безопасно
                    onClick={() => action.onClick(row)}
                    size="sm"
                  >
                    {action.type === "edit" ? (
                      <IconPencil style={{ width: rem(16), height: rem(16) }} />
                    ) : (
                      <IconTrash style={{ width: rem(16), height: rem(16) }} />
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
                onClick={() => handleHeaderClick(col.key)} // ⭐️ onClick — это безопасно
                style={{
                  cursor: col.sortable ? "pointer" : "default",
                  textAlign: col.numeric ? "right" : "left",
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
                style={{ textAlign: "center" }}
              >
                <Text color="dimmed">
                  {searchTerms
                    ? "Нет результатов, соответствующих поиску."
                    : noDataMessage}
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Paper>
  );
};

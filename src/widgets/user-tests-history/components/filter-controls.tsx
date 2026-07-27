import { useAvailableDepartments } from "@/features/departments/hooks/use-departments";
import { Button, Flex, Select, TextInput } from "@mantine/core";
import {
  IconCircleFilled,
  IconFilterStar,
  IconListDetails,
  IconSearch,
} from "@tabler/icons-react";
import { useMemo } from "react";

interface FilterControlsProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  departmentFilter: string;
  onDepartmentFilterChange: (value: string) => void;
  branchFilter: string;
  onBranchFilterChange: (value: string) => void;
}

export const FilterControls = ({
  searchTerm,
  onSearchChange,
  departmentFilter,
  onDepartmentFilterChange,
  branchFilter,
  onBranchFilterChange,
}: FilterControlsProps) => {
  const { data: departments = [] } = useAvailableDepartments();
  const departmentsData = useMemo(() => {
    const names = Array.from(
      new Set(departments.map((department) => department.name))
    );
    return ["Все Отделы", ...names];
  }, [departments]);

  return (
    <Flex gap="md" mb="xl" align="center">
      <TextInput
        placeholder="Поиск по названию теста"
        leftSection={<IconSearch size={16} />}
        value={searchTerm}
        onChange={(event) => onSearchChange(event.currentTarget.value)}
        style={{ flexGrow: 1 }}
      />
      
      <Select
        placeholder="Все Отделы"
        data={departmentsData} // Передаем сгенерированный массив
        value={departmentFilter}
        onChange={(value) => onDepartmentFilterChange(value || "Все Отделы")}
        leftSection={<IconListDetails size={16} />}
        searchable // Добавил searchable, чтобы в большом списке было легче искать
      />
      
      <Select
        placeholder="Все Филиалы"
        data={["Все Филиалы", "Москва", "Санкт-Петербург"]}
        value={branchFilter}
        onChange={(value) => onBranchFilterChange(value || "Все Филиалы")}
        leftSection={<IconCircleFilled size={16} />}
      />
      
      {/* ⚠️ Компонент DateRangePicker должен быть здесь */}
      <Button variant="default" leftSection={<IconFilterStar size={16} />}>
        Фильтр
      </Button>
    </Flex>
  );
};

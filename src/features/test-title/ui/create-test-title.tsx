import { Box, Input, MultiSelect, Text } from "@mantine/core";
import { useTestTitleStore } from "../model/store";
import { useAvailableDepartments } from "@/features/departments/hooks/use-departments";

export const CreateTestTitle = () => {
  const title = useTestTitleStore((state) => state.title);
  const departmentNames = useTestTitleStore(
    (state) => state.departmentNames
  );
  const error = useTestTitleStore((state) => state.error);
  const setTitle = useTestTitleStore((state) => state.setTitle);
  const setDepartmentNames = useTestTitleStore(
    (state) => state.setDepartmentNames
  );
  const { data: departments = [], isLoading } = useAvailableDepartments();
  const departmentOptions = Array.from(
    new Set(departments.map((department) => department.name))
  );

  return (
    <Box
      p="lg"
      bg="#fff"
      style={{
        borderRadius: 8,
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        border: "1px solid #E5E7EB",
      }}
    >
      <Text c="#374151" fz="sm" fw={500}>
        Название Теста
      </Text>

      <Input
        mt="8px"
        placeholder="Введите название теста, например: 'Тест по основам 1С'"
        value={title}
        onChange={(event) => setTitle(event.currentTarget.value)}
        error={error}
      />

      <MultiSelect
        mt="md"
        label="Отделения"
        description="Тест смогут пройти только выбранные отделения"
        placeholder="Выберите одно или несколько отделений"
        data={departmentOptions}
        value={departmentNames}
        onChange={setDepartmentNames}
        disabled={isLoading}
        nothingFoundMessage="Для филиала ещё не созданы отделения"
        searchable
        clearable
        required
      />
    </Box>
  );
};

import {
  Alert,
  Button,
  Center,
  Group,
  Loader,
  Paper,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconAlertCircle, IconBuilding, IconCheck } from "@tabler/icons-react";
import { AxiosError } from "axios";
import { useBranchesList } from "@/features/branches/hooks/use-branches";
import {
  useCreateDepartment,
  useDepartmentsList,
} from "@/features/departments/hooks/use-departments";

interface DepartmentFormValues {
  branchId: string;
  name: string;
}

export const SettingsPage = () => {
  const { data: branches = [], isLoading: branchesLoading } =
    useBranchesList();
  const {
    data: departments = [],
    isLoading: departmentsLoading,
    isError,
  } = useDepartmentsList();
  const createDepartment = useCreateDepartment();

  const form = useForm<DepartmentFormValues>({
    initialValues: {
      branchId: "",
      name: "",
    },
    validate: {
      branchId: (value) => (value ? null : "Выберите филиал"),
      name: (value) =>
        value.trim().length > 0 ? null : "Введите название отделения",
    },
  });

  const handleSubmit = (values: DepartmentFormValues) => {
    createDepartment.mutate(
      {
        branchId: Number(values.branchId),
        name: values.name.trim(),
      },
      {
        onSuccess: (department) => {
          notifications.show({
            title: "Отделение создано",
            message: `«${department.name}» добавлено в филиал «${department.branch.name}».`,
            color: "green",
            icon: <IconCheck size={16} />,
          });
          form.setFieldValue("name", "");
        },
        onError: (error) => {
          const axiosError = error as AxiosError<{ message?: string }>;
          notifications.show({
            title: "Не удалось создать отделение",
            message:
              axiosError.response?.data?.message ??
              "Проверьте название и выбранный филиал.",
            color: "red",
            icon: <IconAlertCircle size={16} />,
          });
        },
      }
    );
  };

  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Настройки отделений</Title>
        <Text c="dimmed" mt={4}>
          Создавайте отделения для филиалов. Они сразу появятся при назначении и
          прохождении тестов.
        </Text>
      </div>

      <Paper withBorder shadow="sm" radius="md" p="lg">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Group align="flex-end" grow>
            <Select
              label="Филиал"
              placeholder="Выберите филиал"
              data={branches.map((branch) => ({
                label: branch.name,
                value: String(branch.id),
              }))}
              searchable
              disabled={branchesLoading}
              leftSection={<IconBuilding size={16} />}
              {...form.getInputProps("branchId")}
            />
            <TextInput
              label="Новое отделение"
              placeholder="Например: Регистратура"
              {...form.getInputProps("name")}
            />
            <Button
              type="submit"
              loading={createDepartment.isPending}
              style={{ flexGrow: 0 }}
            >
              Создать отделение
            </Button>
          </Group>
        </form>
      </Paper>

      <Paper withBorder shadow="sm" radius="md">
        {departmentsLoading ? (
          <Center h={180}>
            <Loader />
          </Center>
        ) : isError ? (
          <Alert color="red" icon={<IconAlertCircle size={18} />}>
            Не удалось загрузить отделения.
          </Alert>
        ) : (
          <Table striped highlightOnHover verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Отделение</Table.Th>
                <Table.Th>Филиал</Table.Th>
                <Table.Th>Дата создания</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {departments.map((department) => (
                <Table.Tr key={department.id}>
                  <Table.Td fw={600}>{department.name}</Table.Td>
                  <Table.Td>{department.branch.name}</Table.Td>
                  <Table.Td>
                    {new Date(department.createdAt).toLocaleDateString("ru-RU")}
                  </Table.Td>
                </Table.Tr>
              ))}
              {departments.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={3}>
                    <Text c="dimmed" ta="center" py="lg">
                      Отделения ещё не созданы.
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        )}
      </Paper>
    </Stack>
  );
};

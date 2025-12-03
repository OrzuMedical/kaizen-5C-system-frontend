// src/features/users/create-user/ui/CreateUserForm.tsx

import {
  Button,
  Group,
  Select,
  TextInput,
  Stack,
  PasswordInput,
  Loader,
  Center,
  Text,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconAlertCircle } from "@tabler/icons-react";

import type { CreateUserPayload } from "@/entities/user/model/types";
import { useRegisterUser } from "../../lib/use-users";

import { useBranchesList } from "@/features/branches/hooks/use-branches";
import { useRolesQuery } from "@/features/roles/lib/api-queries";

interface CreateUserFormProps {
  onClose: () => void;
}

export const CreateUserForm = ({ onClose }: CreateUserFormProps) => {
  const registerMutation = useRegisterUser();

  const { data: branches, isLoading: isLoadingBranches } = useBranchesList();
  const { data: roles, isLoading: isLoadingRoles } = useRolesQuery();

  const isLoadingOptions = isLoadingBranches || isLoadingRoles;

  const form = useForm<CreateUserPayload>({
    initialValues: {
      login: "",
      password: "",
      firstName: "",
      roleId: null,
      branchId: null,
    },
    validate: {
      login: (value) =>
        /^\S+$/.test(value) ? null : "Введите корректный email",
      password: (value) =>
        value && value.length >= 6
          ? null
          : "Пароль должен содержать минимум 6 символов",
      firstName: (value) =>
        value && value.length > 0 ? null : "Имя обязательно",
    },
  });

  const handleSubmit = (values: typeof form.values) => {
    const payload: CreateUserPayload = {
      ...values,
      branchId: values.branchId ? Number(values.branchId) : null,
      roleId: values.roleId ? Number(values.roleId) : null,
    };

    registerMutation.mutate(payload, {
      onSuccess: () => {
        notifications.show({
          title: "Успех",
          message: `Пользователь ${values.login} создан`,
          color: "green",
          icon: <IconCheck size={16} />,
        });
        onClose();
      },
      onError: (error: any) => {
        const errorMessage = error.response?.data?.message || "Ошибка сервера";
        notifications.show({
          title: "Ошибка",
          message: errorMessage,
          color: "red",
          icon: <IconAlertCircle size={16} />,
        });
      },
    });
  };

  const branchData =
    branches?.map((b) => ({ label: b.name, value: String(b.id) })) ?? [];

  const roleData =
    roles?.map((r) => ({ label: r.name, value: String(r.id) })) ?? [];

  if (isLoadingOptions) {
    return (
      <Center style={{ height: 200 }}>
        <Loader size="sm" />
        <Text ml="md">Загрузка данных...</Text>
      </Center>
    );
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack>
        <TextInput
          label="Логин"
          placeholder="mail@example.com"
          required
          {...form.getInputProps("login")}
        />

        <PasswordInput
          label="Пароль"
          placeholder="******"
          required
          {...form.getInputProps("password")}
        />

        <TextInput
          label="Имя"
          placeholder="Иван Петров"
          required
          {...form.getInputProps("firstName")}
        />

        {/* Роль */}
        <Select
          label="Роль"
          placeholder="Выберите роль"
          data={roleData}
          clearable
          key={form.key("roleId")} // 🔥 критично
          {...form.getInputProps("roleId")}
        />

        {/* Филиал */}
        <Select
          label="Филиал"
          placeholder="Необязательно"
          data={branchData}
          clearable
          key={form.key("branchId")} // 🔥 критично
          {...form.getInputProps("branchId")}
        />
      </Stack>

      <Group justify="flex-end" mt="xl">
        <Button
          variant="default"
          onClick={onClose}
          disabled={registerMutation.isPending}
        >
          Отмена
        </Button>

        <Button type="submit" loading={registerMutation.isPending} bg="#2563EB">
          Создать пользователя
        </Button>
      </Group>
    </form>
  );
};

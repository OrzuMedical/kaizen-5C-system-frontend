import { useEffect } from "react";
import { useForm } from "@mantine/form";
import {
  Modal,
  TextInput,
  PasswordInput,
  Select,
  Button,
  Group,
  LoadingOverlay,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useUpdateUser } from "../lib/use-users";
import type { UpdateUserPayload, UserItem } from "@/entities/user/model/types";

interface EditUserModalProps {
  opened: boolean;
  onClose: () => void;
  user: UserItem | null;
  // Предположим, что списки ролей и филиалов приходят пропсами или через хуки
  roles?: { value: string; label: string }[]; 
  branches?: { value: string; label: string }[];
}

export const EditUserModal = ({
  opened,
  onClose,
  user,
  roles = [],
  branches = [],
}: EditUserModalProps) => {
  const updateMutation = useUpdateUser();

  const form = useForm({
    initialValues: {
      login: "",
      firstName: "",
      password: "", // Оставляем пустым по умолчанию
      roleId: "",
      branchId: "",
    },
    validate: {
      login: (value) => (value.length < 3 ? "Логин слишком короткий" : null),
      firstName: (value) => (value.length < 2 ? "Имя слишком короткое" : null),
      password: (value) =>
        value && value.length < 6 ? "Пароль должен быть не менее 6 символов" : null,
    },
  });

  // Заполняем форму данными при открытии
  useEffect(() => {
    if (user && opened) {
      form.setValues({
        login: user.login,
        firstName: user.firstName || "",
        password: "", // Пароль не предзаполняем ради безопасности
        roleId: user.role?.id?.toString() || "",
        branchId: user.branch?.id?.toString() || "",
      });
    }
  }, [user, opened]);

  const handleSubmit = (values: typeof form.values) => {
    if (!user) return;

    const payload: UpdateUserPayload = {
      id: user.id,
      login: values.login,
      firstName: values.firstName,
      ...(values.password ? { password: values.password } : {}),
      roleId: values.roleId ? Number(values.roleId) : undefined,
      branchId: values.branchId ? Number(values.branchId) : undefined,
    };

    updateMutation.mutate(payload, {
      onSuccess: () => {
        notifications.show({
          title: "Успешно",
          message: "Данные пользователя обновлены",
          color: "green",
        });
        onClose();
        form.reset();
      },
      onError: () => {
        notifications.show({
          title: "Ошибка",
          message: "Не удалось обновить пользователя",
          color: "red",
        });
      },
    });
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Редактирование пользователя" centered>
      <LoadingOverlay visible={updateMutation.isPending} />
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput
          label="Логин (Email)"
          placeholder="email@example.com"
          mb="sm"
          {...form.getInputProps("login")}
        />
        
        <TextInput
          label="Имя"
          placeholder="Иван Иванов"
          mb="sm"
          {...form.getInputProps("firstName")}
        />

        <PasswordInput
          label="Новый пароль"
          placeholder="Оставьте пустым, если не меняете"
          mb="sm"
          {...form.getInputProps("password")}
        />

        <Select
          label="Роль"
          placeholder="Выберите роль"
          data={roles}
          mb="sm"
          {...form.getInputProps("roleId")}
        />

        <Select
          label="Филиал"
          placeholder="Выберите филиал"
          data={branches}
          mb="lg"
          {...form.getInputProps("branchId")}
        />

        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>
            Отмена
          </Button>
          <Button type="submit" loading={updateMutation.isPending}>
            Сохранить
          </Button>
        </Group>
      </form>
    </Modal>
  );
};
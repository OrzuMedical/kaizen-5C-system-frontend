import { OTable } from "@/shared/ui/table";
import { useMemo, useState } from "react";
import { UserControls } from "@/features/users/search-and-filter";
// ⚠️ Предполагается, что эти типы уже обновлены в entities/user/model/types.ts
import type { UserItem } from "@/entities/user/model/types";
import {
  Avatar,
  Badge,
  Group,
  Text,
  rem,
  Modal,
  Button,
  Center,
  Loader,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconAlertCircle } from "@tabler/icons-react";
import { useGenerateRandomColor } from "@/shared/hooks/use-generate-random-color";
import type { ColumnDefinition, OTableAction } from "@/shared/ui/table/types";
import { useDeleteUser, useUsersList } from "@/features/users/lib/use-users";
import { useNavigate } from "react-router-dom";

const handleEdit = (user: UserItem) =>
  console.log("Редактировать:", user.firstName || user.login);

interface UseUserColumnsResult {
  columns: ColumnDefinition<UserItem>[];
  actions: OTableAction<UserItem>[];
}

const useUserColumns = (
  handleDeleteConfirm: (user: UserItem) => void
): UseUserColumnsResult => {
  const getGroupColor = useGenerateRandomColor();
  const navigate = useNavigate();

  const userActions: OTableAction<UserItem>[] = useMemo(
    () => [
      { type: "edit", onClick: handleEdit },
      { type: "delete", onClick: handleDeleteConfirm },
    ],
    [handleDeleteConfirm]
  );

  const columns = useMemo(
    () => [
      {
        key: "login" as const,
        label: "Имя / Email",
        sortable: true,
        render: (user: UserItem) => (
          <Group
            gap="sm"
            wrap="nowrap"
            onClick={() => navigate("/users/" + user.id)}
            style={{ cursor: "pointer" }}
          >
            <Avatar
              src={undefined}
              radius="xl"
              size="md"
              alt={user.firstName || user.login}
              style={{ minWidth: rem(32) }}
            />
            <Text fw={600} truncate="end">
              {user.firstName || user.login}
            </Text>
          </Group>
        ),
      },
      // Колонка для отображения только имени (если нужно)
      { key: "firstName" as const, label: "Имя", sortable: false },
      {
        key: "branch" as const,
        label: "Филиал",
        sortable: true,
        render: (user: UserItem) => (
          <Badge
            color={getGroupColor(user.branch?.name || "")}
            variant="light"
            radius="sm"
          >
            {user.branch?.name || "Не привязан"}
          </Badge>
        ),
      },
      {
        key: "role" as const,
        label: "Роль",
        sortable: true,
        render: (user: UserItem) => (
          <Badge
            color={getGroupColor(user.role?.name || "")}
            variant="light"
            radius="sm"
          >
            {user.role?.name || "Нет роли"}
          </Badge>
        ),
      },
      {
        key: "createdAt" as const,
        label: "Дата Создания",
        sortable: true,
        render: (user: UserItem) =>
          user.createdAt
            ? new Date(user.createdAt).toLocaleDateString("ru-RU")
            : "-",
      },
      { key: "actions" as const, label: "Действия" },
    ],
    [getGroupColor]
  );

  return { columns, actions: userActions };
};

export const UsersTableWidget = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [branchFilter, setBranchFilter] = useState("Все");
  const [roleFilter, setRoleFilter] = useState("Все");
  const [sortBy, setSortBy] = useState("createdAt_desc");

  const { data: usersData, isLoading, isError } = useUsersList();
  const deleteMutation = useDeleteUser();

  const [
    deleteModalOpened,
    { open: openDeleteModal, close: closeDeleteModal },
  ] = useDisclosure(false);
  const [userToDelete, setUserToDelete] = useState<UserItem | null>(null);

  const handleDeleteConfirm = (user: UserItem) => {
    setUserToDelete(user);
    openDeleteModal();
  };

  const { columns, actions } = useUserColumns(handleDeleteConfirm);

  const handleExecuteDelete = () => {
    if (userToDelete) {
      deleteMutation.mutate(userToDelete.id, {
        onSuccess: () => {
          notifications.show({
            title: "Успешно",
            message: `Пользователь "${
              userToDelete.firstName || userToDelete.login
            }" удален.`,
            color: "green",
            icon: <IconCheck size={16} />,
          });
          closeDeleteModal();
          setUserToDelete(null);
        },
        onError: () => {
          notifications.show({
            title: "Ошибка удаления",
            message: "Не удалось удалить пользователя. Проверьте права.",
            color: "red",
            icon: <IconAlertCircle size={16} />,
          });
        },
      });
    }
  };

  const filteredUsers = useMemo(() => {
    let users = usersData || [];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      users = users.filter(
        (user) =>
          user.login.toLowerCase().includes(term) ||
          (user.firstName || "").toLowerCase().includes(term)
      );
    }

    if (branchFilter !== "Все") {
      users = users.filter((user) => user.branch?.name === branchFilter);
    }

    if (roleFilter !== "Все") {
      users = users.filter((user) => user.role?.name === roleFilter);
    }

    return users;
  }, [searchTerm, branchFilter, roleFilter, usersData]);

  if (isLoading) {
    return (
      <Center p="xl" style={{ height: 300 }}>
        <Loader size="lg" />
        <Text ml="md">Загрузка пользователей...</Text>
      </Center>
    );
  }

  if (isError) {
    return (
      <Center p="xl" style={{ height: 300 }}>
        <Text color="red">
          Ошибка загрузки данных. Проверьте соединение с API.
        </Text>
      </Center>
    );
  }

  return (
    <>
      <UserControls
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        branchFilter={branchFilter}
        onBranchFilterChange={setBranchFilter}
        roleFilter={roleFilter}
        onRoleFilterChange={setRoleFilter}
      />

      <OTable<UserItem>
        data={filteredUsers}
        columns={columns}
        sortBy={sortBy}
        searchTerms={searchTerm}
        searchKey={["login", "firstName"]}
        noDataMessage="Нет зарегистрированных пользователей"
        actions={actions}
        onSortChange={setSortBy}
      />

      <Modal
        opened={deleteModalOpened}
        onClose={closeDeleteModal}
        title={`Удалить пользователя "${
          userToDelete?.firstName || userToDelete?.login
        }"?`}
        centered
      >
        <Text c="red" size="sm">
          Вы уверены, что хотите удалить этого пользователя?
        </Text>
        <Group justify="flex-end" mt="md">
          <Button
            variant="default"
            onClick={closeDeleteModal}
            disabled={deleteMutation.isPending}
          >
            Отмена
          </Button>
          <Button
            color="red"
            onClick={handleExecuteDelete}
            loading={deleteMutation.isPending}
          >
            Удалить
          </Button>
        </Group>
      </Modal>
    </>
  );
};

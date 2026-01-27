import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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

// Shared
import { OTable } from "@/shared/ui/table";
import type { ColumnDefinition, OTableAction } from "@/shared/ui/table/types";
import { useGenerateRandomColor } from "@/shared/hooks/use-generate-random-color";

// Entities
import type { UserItem } from "@/entities/user/model/types";

// Features (Users)
import { UserControls } from "@/features/users/search-and-filter";
import { useDeleteUser, useUsersList } from "@/features/users/lib/use-users";

import { useBranchesList } from "@/features/branches/hooks/use-branches";
import { useRolesQuery } from "@/features/roles/lib/api-queries";
import { EditUserModal } from "@/features/users/edit-user-modal/edit-user-modal";

// --- Хук конфигурации колонок ---
interface UseUserColumnsResult {
  columns: ColumnDefinition<UserItem>[];
  actions: OTableAction<UserItem>[];
}

const useUserColumns = (
  handleDeleteConfirm: (user: UserItem) => void,
  handleEditClick: (user: UserItem) => void
): UseUserColumnsResult => {
  const getGroupColor = useGenerateRandomColor();
  const navigate = useNavigate();

  const userActions: OTableAction<UserItem>[] = useMemo(
    () => [
      { 
        type: "edit", 
        onClick: handleEditClick 
      },
      { 
        type: "delete", 
        onClick: handleDeleteConfirm 
      },
    ],
    [handleDeleteConfirm, handleEditClick]
  );

  const columns = useMemo<ColumnDefinition<UserItem>[]>(
    () => [
      {
        key: "firstName",
        label: "Имя",
        sortable: true,
        render: (user) => (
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
              alt={user.firstName || ""}
              style={{ minWidth: rem(32) }}
            />
            <Text fw={600} truncate="end">
              {user.firstName}
            </Text>
          </Group>
        ),
      },
      { 
        key: "login", 
        label: "Логин", 
        sortable: true 
      },
      {
        key: "branch",
        label: "Филиал",
        sortable: true,
        render: (user) => (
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
        key: "role",
        label: "Роль",
        sortable: true,
        render: (user) => (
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
        key: "createdAt",
        label: "Дата Создания",
        sortable: true,
        render: (user) =>
          user.createdAt
            ? new Date(user.createdAt).toLocaleDateString("ru-RU")
            : "-",
      },
      { key: "actions", label: "Действия" },
    ],
    [getGroupColor, navigate]
  );

  return { columns, actions: userActions };
};

// --- Основной виджет ---
export const UsersTableWidget = () => {
  // 1. Состояния фильтров и сортировки
  const [searchTerm, setSearchTerm] = useState("");
  const [branchFilter, setBranchFilter] = useState("Все");
  const [roleFilter, setRoleFilter] = useState("Все");
  const [sortBy, setSortBy] = useState("createdAt_desc");

  // 2. Получение данных (Пользователи, Роли, Филиалы)
  const { data: usersData, isLoading: isUsersLoading, isError } = useUsersList();
  const { data: rolesData } = useRolesQuery();
  const { data: branchesData } = useBranchesList();

  // 3. Подготовка данных для Select в модалке (преобразование в {value, label})
  const roleOptions = useMemo(() => {
    if (!rolesData) return [];
    return rolesData.map((role: any) => ({ // Используйте правильный тип RoleItem вместо any
      value: String(role.id),
      label: role.name, // или role.description, если нужно русское название
    }));
  }, [rolesData]);

  const branchOptions = useMemo(() => {
    if (!branchesData) return [];
    return branchesData.map((branch) => ({
      value: String(branch.id),
      label: branch.name,
    }));
  }, [branchesData]);

  // 4. Логика удаления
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

  // 5. Логика редактирования
  const [
    editModalOpened, 
    { open: openEditModal, close: closeEditModal }
  ] = useDisclosure(false);
  const [userToEdit, setUserToEdit] = useState<UserItem | null>(null);

  const handleEditClick = (user: UserItem) => {
    setUserToEdit(user);
    openEditModal();
  };

  // 6. Инициализация колонок с передачей хендлеров
  const { columns, actions } = useUserColumns(handleDeleteConfirm, handleEditClick);

  // 7. Фильтрация данных на клиенте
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

  // 8. Рендер
  if (isUsersLoading) {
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
        <Text c="red">
          Ошибка загрузки данных. Проверьте соединение с API.
        </Text>
      </Center>
    );
  }

  return (
    <>
      {/* Панель управления (Поиск и фильтры) */}
      <UserControls
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        branchFilter={branchFilter}
        onBranchFilterChange={setBranchFilter}
        roleFilter={roleFilter}
        onRoleFilterChange={setRoleFilter}
      />

      {/* Таблица */}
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

      {/* Модальное окно удаления */}
      <Modal
        opened={deleteModalOpened}
        onClose={closeDeleteModal}
        title={`Удалить пользователя "${
          userToDelete?.firstName || userToDelete?.login
        }"?`}
        centered
      >
        <Text c="red" size="sm">
          Вы уверены, что хотите удалить этого пользователя? Это действие нельзя отменить.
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

      {/* Модальное окно редактирования */}
      <EditUserModal
        opened={editModalOpened}
        onClose={() => {
          closeEditModal();
          setUserToEdit(null);
        }}
        user={userToEdit}
        roles={roleOptions}
        branches={branchOptions}
      />
    </>
  );
};
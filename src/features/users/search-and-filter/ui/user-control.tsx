// src/features/users/user-controls.tsx (аналог TestControls)

import { Group, Select, TextInput, rem } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import React from "react";

interface UserControlsProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  branchFilter: string;
  onBranchFilterChange: (value: string) => void;
  roleFilter: string;
  onRoleFilterChange: (value: string) => void;
}

export const UserControls: React.FC<UserControlsProps> = ({
  searchTerm,
  onSearchChange,
  branchFilter,
  onBranchFilterChange,
  roleFilter,
  onRoleFilterChange,
}) => {
  const branchData = [
    { value: "Все", label: "Все филиалы" },
    { value: "Филиал А", label: "Филиал А" },
    { value: "Филиал Б", label: "Филиал Б" },
    { value: "Филиал В", label: "Филиал В" },
  ];

  const roleData = [
    { value: "Все", label: "Все роли" },
    { value: "Администратор", label: "Администратор" },
    { value: "Пользователь", label: "Пользователь" },
  ];

  return (
    <Group justify="flex-start" mb="lg" gap="sm">
      <TextInput
        placeholder="Найти по имени или пароль..."
        value={searchTerm}
        onChange={(event) => onSearchChange(event.currentTarget.value)}
        leftSection={<IconSearch style={{ width: rem(16), height: rem(16) }} />}
        style={{ flexGrow: 1, maxWidth: 350 }}
      />
      <Select
        placeholder="Все филиалы"
        data={branchData}
        value={branchFilter}
        onChange={(value) => onBranchFilterChange(value!)}
        w={200}
        allowDeselect={false}
      />
      <Select
        placeholder="Все роли"
        data={roleData}
        value={roleFilter}
        onChange={(value) => onRoleFilterChange(value!)}
        w={200}
        allowDeselect={false}
      />
    </Group>
  );
};

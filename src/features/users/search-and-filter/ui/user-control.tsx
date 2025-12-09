// src/features/users/user-controls.tsx

import React, { useMemo } from "react";
import { useBranchesList } from "@/features/branches/hooks/use-branches";
import { useRolesQuery } from "@/features/roles/lib/api-queries";
import { Group, Loader, Select, TextInput, rem } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";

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
  const { data: branches, isPending: isBranchesPending } = useBranchesList();
  const { data: roles, isPending: isRolesPending } = useRolesQuery();

  const isLoading = isBranchesPending || isRolesPending || !branches || !roles;

  const branchesSelectValue = useMemo(() => {
    if (!branches) return [];
    return [
      { value: "Все", label: "Все" },
      ...branches.map((b) => ({
        value: b.name,
        label: b.name,
      })),
    ];
  }, [branches]);

  const rolesSelectValue = useMemo(() => {
    if (!roles) return [];
    return [
      { value: "Все", label: "Все" },
      ...roles.map((r) => ({
        value: r.name,
        label: r.name,
      })),
    ];
  }, [roles]);

  if (isLoading) {
    return (
      <Group justify="center" mt="md">
        <Loader />
      </Group>
    );
  }

  return (
    <Group justify="flex-start" mb="lg" gap="sm">
      <TextInput
        placeholder="Найти по имени или паролю..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.currentTarget.value)}
        leftSection={<IconSearch style={{ width: rem(16), height: rem(16) }} />}
        style={{ flexGrow: 1, maxWidth: 350 }}
      />

      <Select
        placeholder="Все филиалы"
        data={branchesSelectValue}
        value={branchFilter || "Все"}
        onChange={(value) => value && onBranchFilterChange(value)}
        w={200}
        allowDeselect={false}
      />

      <Select
        placeholder="Все роли"
        data={rolesSelectValue}
        value={roleFilter || "Все"}
        onChange={(value) => value && onRoleFilterChange(value)}
        w={200}
        allowDeselect={false}
      />
    </Group>
  );
};

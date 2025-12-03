import { OTable } from "@/shared/ui/table";
import { useDisclosure } from "@mantine/hooks";
import { useMemo, useState } from "react";

import { Modal, Text, Button, Group, Center, Loader } from "@mantine/core";
import {
  useBranchesList,
  useDeleteBranch,
} from "@/features/branches/hooks/use-branches";
import type { Branch } from "@/entities/branches/model/types";

export const BranchesTableWidget = () => {
  const { data: branches, isLoading, isError } = useBranchesList();
  const deleteBranch = useDeleteBranch();

  const [branchToDelete, setBranchToDelete] = useState<number | null>(null);
  const [opened, { open, close }] = useDisclosure(false);

  const handleDelete = (branchId: number) => {
    setBranchToDelete(branchId);
    open();
  };

  const columns = useMemo(
    () => [
      { key: "name" as const, label: "Название", sortable: true },
      { key: "address" as const, label: "Адрес", sortable: false },
      {
        key: "createdAt" as const,
        label: "Создан",
        render: (b: Branch) => new Date(b.createdAt).toLocaleDateString(),
      },
      { key: "actions" as const, label: "Действия" },
    ],
    []
  );

  const handleExecuteDelete = () => {
    if (!branchToDelete) return;

    deleteBranch.mutate(branchToDelete, {
      onSuccess: () => {
        close();
        setBranchToDelete(null);
      },
    });
  };

  if (isLoading)
    return (
      <Center p="xl">
        <Loader mr="md" /> Загрузка филиалов...
      </Center>
    );

  if (isError)
    return (
      <Center p="xl">
        <Text color="red">Ошибка загрузки филиалов</Text>
      </Center>
    );

  return (
    <>
      <OTable<Branch>
        data={branches as [] || []}
        columns={columns}
        actions={[
          {
            type: "delete",
            onClick: (branch: Branch) => handleDelete(branch.id),
          },
        ]}
        onSortChange={() => {}}
        sortBy="createdAt_desc"
      />

      <Modal opened={opened} onClose={close} title="Удалить филиал?" centered>
        <Text size="sm" c="red">
          Вы уверены? Это действие необратимо.
        </Text>

        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={close}>
            Отмена
          </Button>
          <Button
            color="red"
            onClick={handleExecuteDelete}
            loading={deleteBranch.isPending}
          >
            Удалить
          </Button>
        </Group>
      </Modal>
    </>
  );
};

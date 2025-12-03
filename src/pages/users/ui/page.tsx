// src/pages/users/users-page.tsx

import { UsersTableWidget } from "@/widgets/user-table";
import { Button, Flex, Text, Title, Tabs, Box, Modal } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks"; // 🆕 Импорт
import { CreateUserForm } from "@/features/users/create-user/ui/create-user-form";
import { BranchesTableWidget } from "@/widgets/branches-table";
import { CreateBranchForm } from "@/features/branches/create-branch/ui";

export const UsersPage = () => {
  const [modalOpened, { open, close }] = useDisclosure(false);
  const [
    branchModalOpened,
    { open: openBranchModal, close: closeBranchModal },
  ] = useDisclosure(false);

  return (
    <>
      <Flex direction="column" gap="md" p="lg">
        <Flex justify="space-between" align="center" mb="lg">
          <Flex direction="column">
            <Title fw="bold" order={2}>
              Пользователи и Филиалы
            </Title>
            <Text mt="8px" c="dimmed">
              Управление пользователями, их ролями и принадлежностью к филиалам.
            </Text>
          </Flex>

          <Button
            leftSection={<IconPlus size={18} />}
            size="md"
            bg="#2563EB"
            onClick={open}
          >
            Добавить Пользователя
          </Button>
        </Flex>

        {/* 2. Табы и Виджет */}
        <Tabs defaultValue="users">
          <Tabs.List>
            <Tabs.Tab value="users">Пользователи</Tabs.Tab>
            <Tabs.Tab value="branches">Филиалы</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="users" pt="md">
            <Box style={{ borderRadius: "var(--mantine-radius-md)" }}>
              <UsersTableWidget />
            </Box>
          </Tabs.Panel>

          <Tabs.Panel value="branches" pt="md">
            <Flex justify="flex-end" mb="md">
              <Button
                leftSection={<IconPlus size={18} />}
                bg="#2563EB"
                onClick={openBranchModal}
              >
                Добавить Филиал
              </Button>
            </Flex>

            <BranchesTableWidget />

            <Modal
              opened={branchModalOpened}
              onClose={closeBranchModal}
              title="Создание филиала"
              centered
            >
              <CreateBranchForm onClose={closeBranchModal} />
            </Modal>
          </Tabs.Panel>
        </Tabs>
      </Flex>

      <Modal
        opened={modalOpened}
        onClose={close}
        title="Создание нового пользователя"
        centered
        overlayProps={{
          backgroundOpacity: 0.55,
          blur: 3,
        }}
      >
        <CreateUserForm onClose={close} />
      </Modal>
    </>
  );
};

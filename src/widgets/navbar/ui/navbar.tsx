import { APP_PATHS } from "@/shared/constants/app-paths";
import { useUserStore } from "@/entities/user"; // <-- 1. Импортируем store
import {
  ActionIcon,
  Box,
  Button,
  Flex,
  Title,
  Stack,
  NavLink, // <-- 2. Используем NavLink для ссылок
} from "@mantine/core";
import {
  IconClockFilled,
  IconHome,
  IconListDetails,
  IconChartBar,
  IconUsers,
  IconSettings,
  IconLogout,
} from "@tabler/icons-react";
import { useNavigate } from "react-router-dom";

export const Navbar = () => {
  const navigate = useNavigate();
  const setIsAuth = useUserStore((state) => state.setIsAuth);

  const handleLogout = () => {
    setIsAuth(false);
    navigate(APP_PATHS.LOGIN);
  };

  const navLinks = [
    {
      label: "Главная",
      icon: IconHome,
      path: APP_PATHS.HOME,
    },
    {
      label: "Мои Тесты",
      icon: IconListDetails,
      path: APP_PATHS.MY_TESTS,
    },
    {
      label: "Результаты",
      icon: IconChartBar,
      path: APP_PATHS.RESULTS,
    },
    {
      label: "Пользователи",
      icon: IconUsers,
      path: APP_PATHS.USERS,
    },
    {
      label: "Настройки",
      icon: IconSettings,
      path: APP_PATHS.SETTINGS,
    },
  ];

  return (
    <Flex
      miw="255px"
      direction="column"
      pos="sticky"
      top={0}
      h="100vh"
      bg="#FFFFFF"
      style={{ borderRight: "1px solid #EDEDED" }}
    >
      <Box p="24px" style={{ borderBottom: "1px solid #EDEDED" }}>
        <Flex
          align="center"
          columnGap="xs"
          onClick={() => navigate(APP_PATHS.HOME)}
          style={{ cursor: "pointer" }}
        >
          <ActionIcon
            w={24}
            h={24}
            radius="sm"
            variant="gradient"
            gradient={{ from: "#2563EB", to: "#1E40AF" }}
          >
            <IconClockFilled size={12} />
          </ActionIcon>
          <Title order={4} ta="center">
            Kaizen System
          </Title>
        </Flex>
      </Box>

      <Flex
        direction="column"
        justify="space-between"
        style={{ flexGrow: 1 }}
        p="16px"
      >
        <Stack gap="xs">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              label={link.label}
              color="#2563EB"
              leftSection={<link.icon size={20} />}
              onClick={() => navigate(link.path)}
              active={window.location.pathname === link.path}
              variant="filled"
              styles={{
                root: { borderRadius: 8, fontSize: "18px", fontWeight: 500 },
              }}
            />
          ))}
        </Stack>

        <Button
          leftSection={<IconLogout size={16} />}
          variant="light"
          color="red"
          onClick={handleLogout}
          radius="md"
        >
          Выйти
        </Button>
      </Flex>
    </Flex>
  );
};

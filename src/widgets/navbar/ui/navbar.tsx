import { APP_PATHS } from "@/shared/constants/app-paths";
import { useUserStore } from "@/entities/user";
import {
  ActionIcon,
  Box,
  Button,
  Flex,
  Title,
  Stack,
  NavLink,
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
import { useNavigate, useLocation } from "react-router-dom";

type Props = {
  onNavigate?: () => void;
};

export const Navbar = ({ onNavigate }: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const setIsAuth = useUserStore((state) => state.setIsAuth);

  const handleLogout = () => {
    setIsAuth(false);
    navigate(APP_PATHS.LOGIN);
    onNavigate?.();
  };

  const navLinks = [
    { label: "Главная", icon: IconHome, path: APP_PATHS.HOME },
    { label: "Мои тесты", icon: IconListDetails, path: APP_PATHS.MY_TESTS },
    { label: "Результаты", icon: IconChartBar, path: APP_PATHS.RESULTS },
    { label: "Пользователи", icon: IconUsers, path: APP_PATHS.USERS },
    { label: "Настройки", icon: IconSettings, path: APP_PATHS.SETTINGS },
  ];

  return (
    <Flex
      w={{ base: "100%", sm: 255 }}
      direction="column"
      h="100vh"
      bg="#FFFFFF"
      style={{ borderRight: "1px solid #EDEDED" }}
    >
      {/* LOGO */}
      <Box p="24px" style={{ borderBottom: "1px solid #EDEDED" }}>
        <Flex
          align="center"
          gap="xs"
          onClick={() => {
            navigate(APP_PATHS.HOME);
            onNavigate?.();
          }}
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
          <Title order={4}>Kaizen System</Title>
        </Flex>
      </Box>

      {/* LINKS */}
      <Flex direction="column" justify="space-between" p="16px" style={{ flex: 1 }}>
        <Stack gap="xs">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              label={link.label}
              leftSection={<link.icon size={20} />}
              active={location.pathname === link.path}
              onClick={() => {
                navigate(link.path);
                onNavigate?.();
              }}
              styles={{
                root: {
                  borderRadius: 8,
                  fontSize: 16,
                  fontWeight: 500,
                },
              }}
            />
          ))}
        </Stack>

        <Button
          leftSection={<IconLogout size={16} />}
          variant="light"
          color="red"
          radius="md"
          onClick={handleLogout}
        >
          Выйти
        </Button>
      </Flex>
    </Flex>
  );
};

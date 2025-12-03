import { APP_PATHS } from "@/shared/constants/app-paths";
import { UserTestsHistoryWidget } from "@/widgets/user-tests-history/ui/user-tests-history-table";
import { Box, Group, Text } from "@mantine/core";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

export const UserPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    if (!id && !isNaN(Number(id))) {
      navigate(APP_PATHS.USERS);
    }
  }, []);

  return (
    <Box p="xl">
      <Group mb="xl">
        <Text fw={700} size="xl">
          История Тестирования
        </Text>
      </Group>
      <UserTestsHistoryWidget targetUserId={Number(id)} />
    </Box>
  );
};

// import { useUserStore } from "@/entities/user"; // Убедитесь, что путь верный
// import { APP_PATHS } from "@/shared/constants/app-paths"; // Убедитесь, что путь верный
import { Navbar } from "@/widgets/navbar";
import { Box, Flex } from "@mantine/core";
import { Outlet } from "react-router-dom";

export const ProtectLayout = () => {
  // const isAuth = useUserStore((state) => state.isAuth);

  // if (!isAuth) {
  //   return <Navigate to={APP_PATHS.LOGIN} replace />;
  // }

  return (
    <Flex>
      <Box>
        <Navbar />
      </Box>
      <Box w="100%" bg="#F9FAFB" p="md">
        <Outlet />
      </Box>
    </Flex>
  );
};

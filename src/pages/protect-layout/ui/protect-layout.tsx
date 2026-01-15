import { Navbar } from "@/widgets/navbar";
import { Box, Flex, Burger, Drawer } from "@mantine/core";
import { Outlet } from "react-router-dom";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";

export const ProtectLayout = () => {
  const [opened, { open, close }] = useDisclosure(false);
  const isMobile = useMediaQuery("(max-width: 768px)");

  return (
    <>
      {/* MOBILE DRAWER */}
      {isMobile && (
        <Drawer
          opened={opened}
          onClose={close}
          size="280px"
          padding={0}
          withCloseButton={false}
        >
          <Navbar onNavigate={close} />
        </Drawer>
      )}

      <Flex>
        {/* DESKTOP SIDEBAR */}
        {!isMobile && (
          <Box>
            <Navbar />
          </Box>
        )}

        <Box w="100%" bg="#F9FAFB" p="md">
          {/* MOBILE HEADER */}
          {isMobile && (
            <Flex mb="md" align="center">
              <Burger opened={opened} onClick={open} />
            </Flex>
          )}

          <Outlet />
        </Box>
      </Flex>
    </>
  );
};

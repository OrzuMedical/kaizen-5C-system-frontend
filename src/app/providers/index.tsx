import { Notifications } from "@mantine/notifications";
import { MantineReactProvider } from "./mantine/provider";
import { ReactQueryProvider } from "./react-query";
import { ReactRouterProvider } from "./react-router";

export const Providers = () => {
  return (
    <ReactQueryProvider>
      <MantineReactProvider>
        <Notifications />
        <ReactRouterProvider />
      </MantineReactProvider>
    </ReactQueryProvider>
  );
};

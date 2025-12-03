import { MantineProvider } from "@mantine/core";
import type { PropsWithChildren } from "react";

export const MantineReactProvider = ({ children }: PropsWithChildren) => {
  return <MantineProvider>{children}</MantineProvider>;
};

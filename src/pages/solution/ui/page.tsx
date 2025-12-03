import { SolutionResultWidget } from "@/widgets/solution-result/ui/solution-result";
import { Box } from "@mantine/core";

export const SolutionsPage = () => {
  return (
    <Box
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--mantine-color-gray-0)", // Легкий серый фон для контраста карточек
        paddingBottom: "40px", // Отступ снизу
        paddingTop: "20px",
      }}
    >
      <SolutionResultWidget />
    </Box>
  );
};

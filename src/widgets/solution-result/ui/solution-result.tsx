import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Markdown from "react-markdown";
import {
  Box,
  Title,
  Text,
  Loader,
  Center,
  Paper,
  Group,
  Button,
  Flex,
  Stack,
  Divider,
  Table,
  Badge,
  Alert,
  ScrollArea,
  TextInput,
  ActionIcon,
} from "@mantine/core";
import {
  IconCheck,
  IconX,
  IconBrain,
  IconPrinter,
  IconArrowLeft,
  IconSend,
} from "@tabler/icons-react";
import { useMediaQuery } from "@mantine/hooks";

import {
  useGetSolutionById,
  useGenerateAiRecommendation,
  useChatWithAi,
} from "@/features/solution/hooks/use-testing";

// --- Интерфейс для структурированного ответа AI ---
interface AiAnalysisData {
  analysis: string;
  level: string;
  action_plan: Array<{
    issue: string;
    cause: string;
    action: string;
    deadline: string;
    owner: string;
  }>;
  management_decision: string;
}

export const SolutionResultWidget = () => {
  const navigate = useNavigate();
  const { solutionId } = useParams<{ solutionId: string }>();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const id = Number(solutionId);
  const chatViewport = useRef<HTMLDivElement>(null);

  // Состояния
  const [aiData, setAiData] = useState<AiAnalysisData | null>(null);
  const [chatMessages, setChatMessages] = useState<
    { role: string; content: string }[]
  >([]);
  const [userQuery, setUserQuery] = useState("");

  const { data: solution, isLoading, isError } = useGetSolutionById(id);
  const { mutate: generateAi, isPending: isAiLoading } =
    useGenerateAiRecommendation();
  const { mutate: sendChat, isPending: isChatLoading } = useChatWithAi(id);

  const scrollToBottom = () =>
    chatViewport.current?.scrollTo({
      top: chatViewport.current.scrollHeight,
      behavior: "smooth",
    });
  useEffect(() => {
    if (chatMessages.length) scrollToBottom();
  }, [chatMessages]);

  const handleAiClick = () => {
    generateAi(id, {
      onSuccess: (res) => {
        try {
          const parsed = JSON.parse(res.recommendation);
          setAiData(parsed);
          setChatMessages([{ role: "assistant", content: parsed.analysis }]);
        } catch (e) {
          console.error("Ошибка парсинга JSON от ИИ", e);
        }
      },
    });
  };

  const handleSendMessage = () => {
    if (!userQuery.trim() || isChatLoading) return;
    const newHistory = [...chatMessages, { role: "user", content: userQuery }];
    setChatMessages(newHistory);
    setUserQuery("");

    sendChat(newHistory, {
      onSuccess: (res) =>
        setChatMessages([
          ...newHistory,
          { role: "assistant", content: res.content },
        ]),
    });
  };

  if (isLoading)
    return (
      <Center h="80vh">
        <Stack align="center">
          <Loader />
          <Text>Загрузка...</Text>
        </Stack>
      </Center>
    );
  if (isError || !solution)
    return (
      <Center h="80vh">
        <Text c="red">Ошибка данных</Text>
      </Center>
    );

  const averageScore5 =
    solution.totalPointsPossible > 0
      ? Number(((solution.score / solution.totalPointsPossible) * 5).toFixed(2))
      : 0;

  return (
    <Box p="md" style={{ maxWidth: 900, margin: "0 auto" }}>
      <Title order={2} mb="xs">
        Результаты аудита 5S
      </Title>

      {/* Статистика */}
      <Flex gap="sm" mb="xl" direction={isMobile ? "column" : "row"}>
        <Paper p="md" withBorder style={{ flex: 1 }}>
          <Text size="xs" c="dimmed" fw={700}>
            ИТОГОВЫЙ БАЛЛ
          </Text>
          <Text size="xl" fw={900} c={averageScore5 >= 3.5 ? "green" : "red"}>
            {averageScore5} / 5
          </Text>
        </Paper>
        <Paper p="md" withBorder style={{ flex: 1 }}>
          <Text size="xs" c="dimmed" fw={700}>
            ДЕПАРТАМЕНТ
          </Text>
          <Text size="md" fw={700}>
            {solution.departmentName || "—"}
          </Text>
        </Paper>
      </Flex>

      {/* ГЛАВНЫЙ AI БЛОК (JSON + TABLE) */}
      <Paper
        withBorder
        p="lg"
        mb="xl"
        radius="md"
        style={{
          borderLeft: "5px solid var(--mantine-color-grape-6)",
          backgroundColor: "#fafaff",
        }}
      >
        <Group justify="space-between" mb="md">
          <Group gap="xs">
            <IconBrain color="purple" />
            <Text fw={700}>Интеллектуальный Kaizen-отчет</Text>
          </Group>
          {!aiData && (
            <Button
              variant="light"
              color="grape"
              onClick={handleAiClick}
              loading={isAiLoading}
            >
              Сформировать анализ
            </Button>
          )}
        </Group>

        {isAiLoading && (
          <Center py="xl">
            <Loader size="sm" color="grape" type="dots" />
          </Center>
        )}

        {aiData && (
          <Stack gap="md">
            <Badge color="grape" size="lg" variant="filled">
              Уровень: {aiData.level}
            </Badge>
            <Text size="sm">{aiData.analysis}</Text>

            <Divider
              label="План корректирующих действий"
              labelPosition="center"
            />

            <ScrollArea scrollbarSize={6}>
              <Table
                striped
                highlightOnHover
                withColumnBorders
                style={{ minWidth: 600 }}
              >
                <Table.Thead bg="gray.0">
                  <Table.Tr>
                    <Table.Th>Проблема</Table.Th>
                    <Table.Th>Причина</Table.Th>
                    <Table.Th>Действие</Table.Th>
                    <Table.Th>Срок</Table.Th>
                    <Table.Th>Ответственный</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {aiData.action_plan.map((row, i) => (
                    <Table.Tr key={i}>
                      <Table.Td>{row.issue}</Table.Td>
                      <Table.Td>{row.cause}</Table.Td>
                      <Table.Td fw={600}>{row.action}</Table.Td>
                      <Table.Td style={{ whiteSpace: "nowrap" }}>
                        {row.deadline}
                      </Table.Td>
                      <Table.Td>{row.owner}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </ScrollArea>

            <Alert color="blue" title="Управленческое решение">
              {aiData.management_decision}
            </Alert>

            {/* ЧАТ С ИИ */}
            <Divider
              mt="xl"
              label="Чат с экспертом Kaizen"
              labelPosition="center"
            />
            <Paper withBorder p="sm" bg="white">
              <ScrollArea h={250} viewportRef={chatViewport} mb="sm">
                <Stack gap="xs">
                  {chatMessages.map((msg, i) => (
                    <Box
                      key={i}
                      p="xs"
                      style={{
                        alignSelf:
                          msg.role === "user" ? "flex-end" : "flex-start",
                        backgroundColor:
                          msg.role === "user" ? "#e7f5ff" : "#f8f9fa",
                        maxWidth: "85%",
                      }}
                    >
                      <Markdown>{msg.content}</Markdown>
                    </Box>
                  ))}
                </Stack>
              </ScrollArea>
              <TextInput
                placeholder="Задайте вопрос по этому аудиту..."
                value={userQuery}
                onChange={(e) => setUserQuery(e.currentTarget.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                rightSection={
                  <ActionIcon
                    onClick={handleSendMessage}
                    loading={isChatLoading}
                    color="grape"
                    variant="filled"
                  >
                    <IconSend size={16} />
                  </ActionIcon>
                }
              />
            </Paper>
          </Stack>
        )}
      </Paper>

      {/* Список ответов */}
      <Stack gap="xs" mb="xl">
        <Divider label="Детализация чеклиста" labelPosition="center" />
        {solution.answers.map((a, i) => (
          <Paper key={i} p="sm" withBorder>
            <Group justify="space-between" wrap="nowrap">
              <Box>
                <Text size="sm" fw={700}>
                  {i + 1}. {a.question.text}
                </Text>
                <Text size="xs" c={a.isCorrect ? "green" : "red"}>
                  Ответ: {a.isCorrect ? "Выполнено" : "Не выполнено"}
                </Text>
              </Box>
              {a.isCorrect ? (
                <IconCheck color="green" />
              ) : (
                <IconX color="red" />
              )}
            </Group>
          </Paper>
        ))}
      </Stack>

      <Group grow className="no-print">
        <Button
          variant="default"
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => navigate(-1)}
        >
          Назад
        </Button>
        <Button
          leftSection={<IconPrinter size={16} />}
          onClick={() => window.print()}
        >
          Печать
        </Button>
      </Group>

      <style>{`
        @media print { .no-print { display: none !important; } }
      `}</style>
    </Box>
  );
};

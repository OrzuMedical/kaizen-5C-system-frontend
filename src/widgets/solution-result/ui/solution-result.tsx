import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Markdown from "react-markdown";
import { useReactToPrint } from "react-to-print"; // 👈 Новая мощная библиотека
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
  IconFileDownload,
  IconArrowLeft,
  IconSend,
} from "@tabler/icons-react";
import { useMediaQuery } from "@mantine/hooks";

import {
  useGetSolutionById,
  useGenerateAiRecommendation,
  useChatWithAi,
} from "@/features/solution/hooks/use-testing";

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
  const printRef = useRef<HTMLDivElement>(null); // 👈 Ссылка на блок для PDF

  const [aiData, setAiData] = useState<AiAnalysisData | null>(null);
  const [chatMessages, setChatMessages] = useState<
    { role: string; content: string }[]
  >([]);
  const [userQuery, setUserQuery] = useState("");

  const { data: solution, isLoading, isError } = useGetSolutionById(id);
  const { mutate: generateAi, isPending: isAiLoading } =
    useGenerateAiRecommendation();
  const { mutate: sendChat, isPending: isChatLoading } = useChatWithAi(id);

  // Настройка react-to-print: распечатает ТОЛЬКО содержимое printRef
  const handleDownloadPdf = useReactToPrint({
    contentRef: printRef, // В новых версиях используется contentRef
    documentTitle: `Аудит_5С_${solution?.departmentName || "Отчет"}`,
  });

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

  const dateStr = new Date(solution.completedAt).toLocaleDateString("ru-RU");

  return (
    <Box p="md" style={{ maxWidth: 900, margin: "0 auto" }}>
      {/* Кнопки управления (вне зоны печати) */}
      <Group justify="space-between" mb="lg">
        <Button
          variant="default"
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => navigate(-1)}
        >
          Назад
        </Button>
        <Button
          leftSection={<IconFileDownload size={16} />}
          onClick={() => handleDownloadPdf()}
          color="blue"
        >
          Скачать детальный Акт (PDF)
        </Button>
      </Group>
      {/* ========================================================= */}
      {/* ОБЛАСТЬ ПЕЧАТИ (ВСЁ, ЧТО ВНУТРИ, ПОПАДЕТ В PDF БЕЗ NAVBAR)*/}
      {/* ========================================================= */}
      <Box
        ref={printRef}
        className="print-container"
        bg="white"
        p={isMobile ? "xs" : "xl"}
      >
        {/* 📜 ЮРИДИЧЕСКАЯ ШАПКА */}
        <Box mb="xl">
          <Title
            order={2}
            ta="center"
            mb="sm"
            style={{ textTransform: "uppercase" }}
          >
            Акт проведения аудита 5S
          </Title>
          <Divider mb="sm" color="black" />
          <Flex justify="space-between" fw={700} className="print-row">
            <Text>Подразделение: {solution.departmentName || "—"}</Text>
            <Text>Дата аудита: {dateStr}</Text>
          </Flex>
          <Flex justify="space-between" mt="xs" fw={700} className="print-row">
            <Text>Уровень соответствия: {averageScore5} из 5.0</Text>
            <Text>
              Сотрудник: {solution.user?.firstName || solution.user?.login}
            </Text>
          </Flex>
          <Divider mt="sm" mb="xl" color="black" />
        </Box>

        {/* ========================================================= */}
        {/* БЛОК AI АНАЛИЗА И ТАБЛИЦА                                 */}
        {/* ========================================================= */}
        <Paper
          withBorder
          p="lg"
          mb="xl"
          radius="md"
          className="ai-report-paper"
        >
          <Group justify="space-between" mb="md" className="no-print">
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
            <Center py="xl" className="no-print">
              <Loader size="sm" color="grape" type="dots" />
            </Center>
          )}

          {aiData && (
            <Stack gap="md">
              <Group className="no-print">
                <Badge color="grape" size="lg" variant="filled">
                  Уровень: {aiData.level}
                </Badge>
              </Group>

              <Text fw={700} size="lg">
                1. Заключение аудитора
              </Text>
              <Text size="sm">{aiData.analysis}</Text>

              <Text fw={700} size="lg" mt="md">
                2. План корректирующих действий
              </Text>

              <ScrollArea scrollbarSize={6} className="table-print-container">
                <Table
                  striped
                  highlightOnHover
                  withColumnBorders
                  withTableBorder
                >
                  <Table.Thead bg="gray.1">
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

              <Text fw={700} size="lg" mt="md">
                3. Управленческое решение
              </Text>
              <Alert color="blue" variant="light" className="management-alert">
                {aiData.management_decision}
              </Alert>

              {/* 📜 ЮРИДИЧЕСКИЕ ПОДПИСИ */}
              <Box className="signatures-block" mt="xl" pt="xl">
                <Flex justify="space-between" mt="xl" pt="xl">
                  <Box>
                    <Text fw={700}>Руководитель подразделения:</Text>
                    <Text mt="lg">
                      ____________________ / ____________________ /
                    </Text>
                  </Box>
                  <Box>
                    <Text fw={700}>Аудитор:</Text>
                    <Text mt="lg">
                      ____________________ / {solution.user?.firstName || "ФИО"}{" "}
                      /
                    </Text>
                  </Box>
                </Flex>
              </Box>
            </Stack>
          )}
        </Paper>

        {/* ========================================================= */}
        {/* ДЕТАЛИЗАЦИЯ ЧЕКЛИСТА (ПРИЛОЖЕНИЕ 1) - НОВАЯ СТРАНИЦА В PDF*/}
        {/* ========================================================= */}
        <Box className="page-break" mt="xl" pt="xl">
          <Title
            order={3}
            ta="center"
            mb="md"
            style={{ textTransform: "uppercase" }}
          >
            Приложение №1: Детализация чеклиста
          </Title>
          <Divider mb="lg" color="black" />

          <Stack gap="xs">
            {solution.answers.map((a, i) => (
              <Paper key={i} p="sm" withBorder className="checklist-item">
                <Group justify="space-between" wrap="nowrap">
                  <Box>
                    <Text size="sm" fw={700}>
                      {i + 1}. {a.question.text}
                    </Text>
                    <Text
                      size="xs"
                      c={a.isCorrect ? "green.7" : "red.7"}
                      fw={600}
                    >
                      Ответ:{" "}
                      {a.isCorrect ? "Выполнено (Да)" : "Не выполнено (Нет)"}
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
        </Box>

        {/* ========================================================= */}
        {/* ЧАТ С ИИ (НЕ ПЕЧАТАЕМ В PDF, ТОЛЬКО ДЛЯ ЭКРАНА)           */}
        {/* ========================================================= */}
        {aiData && (
          <Box className="no-print" mt="xl">
            <Divider
              mb="md"
              label="Чат с экспертом Kaizen"
              labelPosition="center"
            />
            <Paper withBorder p="md" bg="gray.0" radius="md">
              <ScrollArea
                h={250}
                viewportRef={chatViewport}
                mb="sm"
                bg="white"
                p="sm"
                style={{ border: "1px solid #e9ecef", borderRadius: "4px" }}
              >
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
                        border:
                          msg.role === "assistant"
                            ? "1px solid #dee2e6"
                            : "none",
                        maxWidth: "85%",
                        borderRadius: "8px",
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
          </Box>
        )}
      </Box>{" "}
      {/* End of printRef */}
      {/* ========================================================= */}
      {/* CSS ТОЛЬКО ДЛЯ ПЕЧАТИ (ОБЕСПЕЧИВАЕТ ИДЕАЛЬНЫЙ ВИД)        */}
      {/* ========================================================= */}
      <style>{`
        @media print {
          @page { size: A4; margin: 15mm; }
          
          /* Гарантируем печать цветных плашек и текста */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }

          body { background: white !important; font-family: 'Times New Roman', Times, serif !important; color: black !important; }
          
          .no-print { display: none !important; }
          
          /* Убираем тени и лишние отступы у оберток */
          .ai-report-paper { border: none !important; padding: 0 !important; margin: 0 !important; box-shadow: none !important; }
          .print-container { padding: 0 !important; }

          /* Таблица: делаем компактной, чтобы всё влезло */
          .table-print-container { overflow: visible !important; }
          .table-print-container table { width: 100% !important; border-collapse: collapse !important; font-size: 11pt !important; }
          .table-print-container th, .table-print-container td { border: 1pt solid black !important; padding: 6px !important; white-space: normal !important; }
          .table-print-container th { background-color: #f0f0f0 !important; }
          
          /* Управленческое решение без синего фона в PDF (для строгости) */
          .management-alert { background: transparent !important; border: 1pt solid black !important; color: black !important; padding: 10px !important; }
          
          /* Подписи прижимаем вниз, запрещаем их разрывать */
          .signatures-block { page-break-inside: avoid; }

          /* Детализация вопросов: новая страница */
          .page-break { page-break-before: always !important; margin-top: 0 !important; padding-top: 0 !important; }
          
          /* Чеклист: компактный вид */
          .checklist-item { border: none !important; border-bottom: 1pt solid #ccc !important; padding: 8px 0 !important; margin: 0 !important; box-shadow: none !important; page-break-inside: avoid; }
        }
      `}</style>
    </Box>
  );
};

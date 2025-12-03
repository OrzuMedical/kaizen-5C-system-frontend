import { useState } from "react";
import {
  Card,
  Title,
  Table,
  Loader,
  Center,
  Modal,
  Button,
  Text,
} from "@mantine/core";

import type { UserSolutionItem } from "@/entities/analytics/model/types";
import {
  useUserSolutions,
  useUserTestDetails,
} from "@/features/analystics/lib/hooks";

export const UserSolutionsWidget = ({ userId }: { userId: number }) => {
  const { data, isLoading } = useUserSolutions(userId);
  const [selectedSolutionId, setSelectedSolutionId] = useState<number | null>(
    null
  );
  const { data: solutionDetails, isLoading: isLoadingDetails } =
    useUserTestDetails(selectedSolutionId);

  if (isLoading)
    return (
      <Center style={{ height: 160 }}>
        <Loader />
      </Center>
    );

  return (
    <Card shadow="sm">
      <Title order={5}>Решения пользователя</Title>
      {!data || data.length === 0 ? (
        <Text>Нет завершенных решений</Text>
      ) : (
        <Table>
          <thead>
            <tr>
              <th>Тест</th>
              <th>Баллы</th>
              <th>Филиал</th>
              <th>Датa</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.map((s: UserSolutionItem) => (
              <tr key={s.id}>
                <td>{s.testTitle}</td>
                <td>
                  {s.score}/{s.totalPointsPossible}
                </td>
                <td>{s.branchName}</td>
                <td>{new Date(s.completedAt).toLocaleString()}</td>
                <td>
                  <Button size="xs" onClick={() => setSelectedSolutionId(s.id)}>
                    Детали
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal
        opened={!!selectedSolutionId}
        onClose={() => setSelectedSolutionId(null)}
        size="lg"
      >
        {isLoadingDetails ? (
          <Center>
            <Loader />
          </Center>
        ) : solutionDetails ? (
          <div>
            <Title order={5}>{solutionDetails.testTitle}</Title>
            <Text>
              Баллы: {solutionDetails.score}/
              {solutionDetails.totalPointsPossible}
            </Text>
            <div style={{ whiteSpace: "pre-wrap", marginTop: 12 }}>
              {solutionDetails.answers.map((a, i) => (
                <div key={i} style={{ marginBottom: 8 }}>
                  <Text fw={600}>{a.questionText}</Text>
                  <Text size="sm">
                    Получено: {a.pointsEarned}/{a.pointsPossible} —{" "}
                    {a.isCorrect ? "Верно" : "Неверно"}
                  </Text>
                  <Text size="sm" color="dimmed">
                    Ответы:{" "}
                    {a.userAnswers?.join(", ") ||
                      (a.userAnswers === null ? "Текстовый ответ" : "-")}
                  </Text>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Text>Нет данных</Text>
        )}
      </Modal>
    </Card>
  );
};

export interface SolutionItem {
  id: number;
  testId: number;
  userId: number;
  branchId: number | null;
  departmentName: string | null;
  totalPointsPossible: number;
  score: number; // Добавлено для полноты
  status: "in_progress" | "completed" | "graded";
  startedAt: string;
  completedAt: string | null;
}

export interface SubmitSolutionPayload {
  departmentName: string;
  answers: {
    questionId: string;
    selectedAnswerIds?: string[] | null; // Для множественного/одиночного выбора
    userAnswerText?: string | null; // Для текстовых ответов
  }[];
}

export interface AnswerSubmissionDto {
  questionId: string;
  selectedAnswerIds?: string[] | null;
  userAnswerText?: string | null;
}

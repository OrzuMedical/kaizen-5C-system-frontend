import {
  useMutation,
  useQuery,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import {
  startAttemptRequest,
  submitAnswersRequest,
  fetchSolutionResult,
  generateAiRecommendationRequest,
  chatWithAiRequest,
} from "@/entities/solution/api/solution.api";
import type {
  SolutionItem,
  SubmitSolutionPayload,
} from "@/entities/solution/model/types";

// Определяем расширенный интерфейс (можно вынести в model/types.ts)
export interface FullSolutionResult {
  id: number;
  user: { firstName: string; login: string };
  test: { title: string };
  score: number;
  totalPointsPossible: number;
  completedAt: string;
  departmentName: string | null;
  answers: Array<{
    isCorrect: boolean;
    pointsEarned: number;
    question: {
      text: string;
      points: number;
      answers: Array<{ id: string; text: string; isCorrect: boolean }>;
      group: { name: string };
    };
    userAnswerText: string | null;
    selectedAnswerIds: string[] | null;
  }>;
}

export const useStartAttempt = (): UseMutationResult<
  SolutionItem,
  unknown,
  number
> => {
  return useMutation({
    mutationFn: startAttemptRequest,
  });
};

export const useSubmitAnswers = (
  solutionId: number
): UseMutationResult<SolutionItem, unknown, SubmitSolutionPayload> => {
  return useMutation({
    mutationFn: (payload) => submitAnswersRequest(solutionId, payload),
  });
};

export const useGetSolutionById = (
  solutionId: number
): UseQueryResult<FullSolutionResult> => {
  const isEnabled = solutionId > 0 && !isNaN(solutionId);

  return useQuery({
    queryKey: ["solutions", "result", solutionId],
    queryFn: async ({ queryKey }) => {
      const data = await fetchSolutionResult(queryKey[2] as number);
      return data as unknown as FullSolutionResult;
    },
    enabled: isEnabled,
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });
};

export const useGenerateAiRecommendation = () => {
  return useMutation({
    mutationFn: (solutionId: number) => generateAiRecommendationRequest(solutionId),
  });
};

export const useChatWithAi = (solutionId: number) => {
  return useMutation({
    mutationFn: (messages: { role: string; content: string }[]) => 
      chatWithAiRequest(solutionId, messages),
  });
};
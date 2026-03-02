import { $api } from "@/shared/api";

import type { SolutionItem, SubmitSolutionPayload } from "../model/types";

export const startAttemptRequest = async (
  testId: number
): Promise<SolutionItem> => {
  const response = await $api.post<SolutionItem>(`/solutions/start/${testId}`);
  return response.data;
};

export const submitAnswersRequest = async (
  solutionId: number,
  payload: SubmitSolutionPayload
): Promise<SolutionItem> => {
  const response = await $api.post<SolutionItem>(
    `/solutions/submit/${solutionId}`,
    payload
  );
  return response.data;
};

export const fetchSolutionResult = async (
  solutionId: number
): Promise<SolutionItem> => {
  if (!solutionId || solutionId <= 0) {
    throw new Error("Solution ID is required.");
  }

  const response = await $api.get<SolutionItem>(`/solutions/my/${solutionId}`);

  return response.data;
};

export const generateAiRecommendationRequest = async (
  solutionId: number
): Promise<{ recommendation: string }> => {
  const response = await $api.post<{ recommendation: string }>(
    `/solutions/ai-generate/${solutionId}`
  );
  return response.data;
};

export const chatWithAiRequest = async (
  solutionId: number,
  messages: { role: string; content: string }[]
): Promise<{ content: string }> => {
  const response = await $api.post<{ content: string }>(
    `/solutions/ai-chat/${solutionId}`,
    { messages }
  );
  return response.data;
};
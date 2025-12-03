import { $api } from "@/shared/api";
import type { QuestionGroup } from "@/entities/question";

export interface CreateTestPayload {
  title: string;
  groups: QuestionGroup[];
}

interface TestCreationResponse {
  id: number;
  title: string;
}

export interface TestItem {
  id: number;
  title: string;
  groupsNames: string[];
  questionsCount: number;
  createdAt: string;
}

export const createTestRequest = async (
  payload: CreateTestPayload
): Promise<TestCreationResponse> => {
  const response = await $api.post<TestCreationResponse>("/tests", payload);
  return response.data;
};

export const createGlobalTestRequest = async (
  payload: CreateTestPayload
): Promise<TestCreationResponse> => {
  const response = await $api.post<TestCreationResponse>(
    "/tests?global=true",
    payload
  );
  return response.data;
};

export const fetchTestsList = async (): Promise<TestItem[]> => {
  const response = await $api.get<TestItem[]>("/tests");
  return response.data;
};

export const deleteTestRequest = async (id: number): Promise<void> => {
  await $api.delete(`/tests/${id}`);
};

export const fetchTestById = async (id: number): Promise<CreateTestPayload> => {
  const response = await $api.get<CreateTestPayload>(`/tests/${id}`);
  return response.data;
}


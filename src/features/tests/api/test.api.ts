import { $api } from "@/shared/api";
import type { QuestionGroup } from "@/entities/question";

export interface CreateTestPayload {
  title: string;
  departmentNames: string[];
  groups: QuestionGroup[];
}

export interface TestDetails extends CreateTestPayload {
  id: number;
  groupsNames: string[];
  questionsCount: number;
  createdAt: string;
  updatedAt: string;
  branchId: number | null;
}

export interface TestItem {
  id: number;
  title: string;
  groupsNames: string[];
  departmentNames: string[];
  questionsCount: number;
  createdAt: string;
  branchId: number | null;
  canEdit: boolean;
}

export const createTestRequest = async (
  payload: CreateTestPayload
): Promise<TestDetails> => {
  const response = await $api.post<TestDetails>("/tests", payload);
  return response.data;
};

export const createGlobalTestRequest = async (
  payload: CreateTestPayload
): Promise<TestDetails> => {
  const response = await $api.post<TestDetails>("/tests?global=true", payload);
  return response.data;
};

export const updateTestRequest = async (
  id: number,
  payload: CreateTestPayload
): Promise<TestDetails> => {
  const response = await $api.put<TestDetails>(`/tests/${id}`, payload);
  return response.data;
};

export const fetchTestsList = async (): Promise<TestItem[]> => {
  const response = await $api.get<TestItem[]>("/tests");
  return response.data;
};

export const deleteTestRequest = async (id: number): Promise<void> => {
  await $api.delete(`/tests/${id}`);
};

export const fetchTestById = async (id: number): Promise<TestDetails> => {
  const response = await $api.get<TestDetails>(`/tests/${id}`);
  return response.data;
};

export const fetchTestForAttemptById = async (
  id: number
): Promise<TestDetails> => {
  const response = await $api.get<TestDetails>(`/tests/${id}/attempt`);
  return response.data;
};

import {
  useMutation,
  useQuery,
  type UseMutationResult,
} from "@tanstack/react-query";
import {
  createTestRequest,
  createGlobalTestRequest,
  fetchTestsList,
  type CreateTestPayload,
  type TestItem,
  deleteTestRequest,
  fetchTestById,
  fetchTestForAttemptById,
  updateTestRequest,
  type TestDetails,
} from "../api/test.api";
import { queryClient } from "@/shared/api/query-client";

interface CreateTestVariables extends CreateTestPayload {
  isGlobal?: boolean;
}

export const useCreateTest = (): UseMutationResult<
  TestDetails,
  unknown,
  CreateTestVariables
> => {
  return useMutation({
    mutationFn: (variables) => {
      const { isGlobal, ...payload } = variables;
      return isGlobal
        ? createGlobalTestRequest(payload)
        : createTestRequest(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tests", "list"] });
    },
  });
};

export const useUpdateTest = () => {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: CreateTestPayload;
    }) => updateTestRequest(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tests", "list"] });
      queryClient.invalidateQueries({
        queryKey: ["tests", "item", variables.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["tests", "attempt", variables.id],
      });
    },
  });
};

export const useTestsList = () => {
  return useQuery<TestItem[]>({
    queryKey: ["tests", "list"],
    queryFn: fetchTestsList,
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });
};

export const useDeleteTest = () => {
  return useMutation({
    mutationFn: (id: number) => deleteTestRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tests", "list"] });
    },
  });
};

export const useFetchTestById = (id: number) => {
  return useQuery<TestDetails>({
    queryKey: ["tests", "item", id],
    queryFn: () => fetchTestById(id),
    enabled: Number.isInteger(id) && id > 0,
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });
};

export const useFetchTestForAttemptById = (id: number) => {
  return useQuery<TestDetails>({
    queryKey: ["tests", "attempt", id],
    queryFn: () => fetchTestForAttemptById(id),
    enabled: Number.isInteger(id) && id > 0,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
};

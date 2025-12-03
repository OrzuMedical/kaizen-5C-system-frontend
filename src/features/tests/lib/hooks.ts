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
} from "../api/test.api";
import { queryClient } from "@/shared/api/query-client";

interface CreateTestVariables extends CreateTestPayload {
  isGlobal?: boolean;
}

export const useCreateTest = (): UseMutationResult<
  any,
  unknown,
  CreateTestVariables
> => {
  return useMutation({
    mutationFn: (variables) => {
      const { isGlobal, ...payload } = variables;

      if (isGlobal) {
        return createGlobalTestRequest(payload);
      }
      return createTestRequest(payload);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tests", "list"] });
    },
    onError: (error) => {
      console.error("Test creation failed:", error);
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
    onError: (error) => {
      console.error("Test deletion failed:", error);
    },
  });
};

export const useFetchTestById = (id: number) => {
  return useQuery<CreateTestPayload>({
    queryKey: ["tests", "item", id],
    queryFn: () => fetchTestById(id),
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });
};

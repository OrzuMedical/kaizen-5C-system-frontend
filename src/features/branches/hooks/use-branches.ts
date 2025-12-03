// features/branches/hooks/use-branches.ts

import {
  createBranchRequest,
  deleteBranchRequest,
  fetchBranchesList,
  updateBranchRequest,
} from "@/entities/branches/api/branch.api";
import type { BranchItem } from "@/entities/user/model/types";
import { queryClient } from "@/shared/api/query-client";
import {
  useMutation,
  useQuery,
  type UseMutationResult,
} from "@tanstack/react-query";

// Ключ для запросов к филиалам
const BRANCHES_LIST_KEY = ["branches", "list"];

// --- 1. Хук для получения списка филиалов (GET /branches) ---
export const useBranchesList = () => {
  return useQuery<BranchItem[]>({
    queryKey: BRANCHES_LIST_KEY,
    queryFn: fetchBranchesList,
    staleTime: 1000 * 60 * 5,
  });
};

// --- 2. Хук для создания филиала (POST /branches) ---
export const useCreateBranch = (): UseMutationResult<
  BranchItem, // Ответ
  unknown
> => {
  return useMutation({
    mutationFn: createBranchRequest,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BRANCHES_LIST_KEY });
    },
    onError: (error) => {
      console.error("Branch creation failed:", error);
    },
  });
};

// --- 3. Хук для обновления филиала (PUT /branches/:id) ---
export const useUpdateBranch = (): UseMutationResult<
  BranchItem, // Ответ
  unknown
> => {
  return useMutation({
    mutationFn: updateBranchRequest,

    onSuccess: () => {
      // Инвалидация списка после обновления
      queryClient.invalidateQueries({ queryKey: BRANCHES_LIST_KEY });
    },
    onError: (error) => {
      console.error("Branch update failed:", error);
    },
  });
};

// --- 4. Хук для удаления филиала (DELETE /branches/:id) ---
export const useDeleteBranch = (): UseMutationResult<
  void, // Ответ (void/нет тела)
  unknown,
  number // ID филиала для удаления
> => {
  return useMutation({
    mutationFn: deleteBranchRequest,

    onSuccess: () => {
      // Инвалидация списка после удаления
      queryClient.invalidateQueries({ queryKey: BRANCHES_LIST_KEY });
    },
    onError: (error) => {
      console.error("Branch deletion failed:", error);
    },
  });
};

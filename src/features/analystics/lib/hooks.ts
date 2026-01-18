import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteUserSolution,
  fetchBranchReport,
  fetchDepartmentReport,
  fetchUserAllSolutions,
  fetchUserSolutions,
  fetchUserTestDetails,
} from "../../../entities/analytics/api/analytics.api";
import type { ReportQueryFilters } from "../../../entities/analytics/model/types";

export const useBranchReport = (filters?: ReportQueryFilters) =>
  useQuery({
    queryKey: ["analytics", "branch", filters],
    queryFn: () => fetchBranchReport(filters),
    placeholderData: (prev) => prev,
  });

export const useDepartmentReport = (filters?: ReportQueryFilters) =>
  useQuery({
    queryKey: ["analytics", "department", filters],
    queryFn: () => fetchDepartmentReport(filters),
    placeholderData: (prev) => prev,
  });

export const useUserSolutions = (userId: number | null) =>
  useQuery({
    queryKey: ["analytics", "user", userId, "solutions"],
    queryFn: () => fetchUserSolutions(userId as number),
    enabled: !!userId,
  });

export const useUserTestDetails = (solutionId: number | null) =>
  useQuery({
    queryKey: ["analytics", "solution", solutionId],
    queryFn: () => fetchUserTestDetails(solutionId as number),
    enabled: !!solutionId,
  });

export const useUserAllSolutions = (userId: number | null) =>
  useQuery({
    queryKey: ["analytics", "user", userId, "all-solutions"],
    queryFn: () => fetchUserAllSolutions(userId as number),
    enabled: !!userId,
  });

export const useDeleteUserSolution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (solutionId: number) => deleteUserSolution(solutionId),
    onSuccess: (_) => {
      queryClient.invalidateQueries({
        queryKey: ["analytics", "user"],
      });
    },
  });
};

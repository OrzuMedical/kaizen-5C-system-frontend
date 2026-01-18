import { $api } from "@/shared/api";
import type {
  BranchReport,
  DepartmentReport,
  ReportQueryFilters,
  UserSolutionItem,
  UserTestDetails,
} from "../model/types";

export const fetchBranchReport = async (filters?: ReportQueryFilters) => {
  const res = await $api.get<BranchReport>("/analytics/branch", {
    params: filters,
  });
  return res.data;
};

export const fetchDepartmentReport = async (filters?: ReportQueryFilters) => {
  const res = await $api.get<DepartmentReport>("/analytics/department", {
    params: filters,
  });
  return res.data;
};

export const fetchUserSolutions = async (userId: number) => {
  const res = await $api.get<UserSolutionItem[]>(
    `/analytics/user/solutions/${userId}`
  );
  return res.data;
};

export const fetchUserTestDetails = async (solutionId: number) => {
  const res = await $api.get<UserTestDetails>(`/analytics/user/${solutionId}`);
  return res.data;
};

export const fetchUserAllSolutions = async (userId: number) => {
  const res = await $api.get<UserSolutionItem[]>(
    `/analytics/user/solutions/${userId}`
  );
  return res.data;
};

export const deleteUserSolution = async (solutionId: number) => {
  const res = await $api.delete<{ message: string }>(
    `/solutions/${solutionId}`
  );
  return res.data;
};

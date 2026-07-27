import { useMutation, useQuery } from "@tanstack/react-query";
import {
  createDepartment,
  fetchAvailableDepartments,
  fetchDepartments,
} from "@/entities/department/api/department.api";
import { queryClient } from "@/shared/api/query-client";

const DEPARTMENTS_KEY = ["departments"] as const;

export const useDepartmentsList = () =>
  useQuery({
    queryKey: [...DEPARTMENTS_KEY, "list"],
    queryFn: fetchDepartments,
  });

export const useAvailableDepartments = () =>
  useQuery({
    queryKey: [...DEPARTMENTS_KEY, "available"],
    queryFn: fetchAvailableDepartments,
  });

export const useCreateDepartment = () =>
  useMutation({
    mutationFn: createDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DEPARTMENTS_KEY });
    },
  });

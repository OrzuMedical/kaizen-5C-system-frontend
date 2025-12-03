import {
  assignRolePermissions,
  createRole,
  deleteRole,
  fetchRoleById,
  fetchRoles,
} from "@/entities/role/api/role.api";
import type { AssignPermissionsDto } from "@/entities/role/model/types";
import { queryClient } from "@/shared/api/query-client";
import { useMutation, useQuery } from "@tanstack/react-query";

export const useRolesQuery = () =>
  useQuery({ queryKey: ["roles"], queryFn: fetchRoles });

export const useRoleQuery = (id: number) =>
  useQuery({
    queryKey: ["role", id],
    queryFn: () => fetchRoleById(id),
    enabled: !!id,
  });

export const useCreateRoleMutation = () => {
  return useMutation({
    mutationFn: createRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
  });
};

export const useAssignPermissionsMutation = (id: number) => {
  return useMutation({
    mutationFn: (data: AssignPermissionsDto) => assignRolePermissions(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["role", id] });
    },
  });
};

export const useDeleteRoleMutation = () => {
  return useMutation({
    mutationFn: deleteRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
  });
};

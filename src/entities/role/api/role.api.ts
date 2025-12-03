import { $api } from '@/shared/api';
import type { AssignPermissionsDto, CreateRoleDto, Role } from '../model/types';

// --- API FUNCTIONS ---

export const fetchRoles = async (): Promise<Role[]> => {
  return $api.get('/roles').then((res) => res.data);
};

export const fetchRoleById = async (id: number): Promise<Role> => {
  return $api.get(`/roles/${id}`).then((res) => res.data);
};

export const createRole = async (data: CreateRoleDto): Promise<Role> => {
  return $api.post('/roles', data).then((res) => res.data);
};

export const assignRolePermissions = async (
  id: number,
  data: AssignPermissionsDto
): Promise<Role> => {
  return $api.post(`/roles/${id}/permissions`, data).then((res) => res.data);
};

export const deleteRole = async (id: number): Promise<void> => {
  return $api.delete(`/roles/${id}`).then((res) => res.data);
};


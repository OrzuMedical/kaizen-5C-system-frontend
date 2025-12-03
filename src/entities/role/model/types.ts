export interface Role {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  permissions: { id: number; name: string; description: string }[];
}

// DTO from backend
export interface CreateRoleDto {
  name: string;
  description?: string;
}

export interface AssignPermissionsDto {
  permissionNames: string[];
}

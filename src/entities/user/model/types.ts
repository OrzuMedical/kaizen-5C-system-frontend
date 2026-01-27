import type { Role } from "@/entities/role/model/types";

export interface BranchItem {
  id: number;
  name: string;
  address?: string | null;
}

export interface CreateUserPayload {
  login: string;
  password: string;
  firstName: string;

  roleId: number | null;
  branchId: number | null;
}

export interface BranchItem {
  id: number;
  name: string;
  // ⭐️ ДОБАВЛЕНО
  createdAt: string;
  updatedAt: string;
}

export interface UserItem {
  id: number;
  login: string;
  firstName: string | null;
  role: Role| null;
  branch: BranchItem | null;

  // ⭐️ ДОБАВЛЕНО: Эти поля необходимы для колонки 'Дата Создания'
  createdAt: string;
  updatedAt: string;
}

export interface UserRegistrationResponse {
  id: number;
  login: string;
  firstName: string | null;
  roleId: number | null;
  branchId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserFull {
  id: number;
  login: string;
  firstName: string | null;
  roleId: number | null;
  branchId: number | null;

  role: Role | null;
  branch: BranchItem | null;

  createdAt: string;
  updatedAt: string;
}

export interface CreateUserPayload {
  login: string;
  password: string;
  firstName: string;

  roleId: number | null;
  branchId: number | null;
}

export interface UpdateUserPayload extends Partial<CreateUserPayload> {
  id: number;
}
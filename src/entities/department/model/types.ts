import type { Branch } from "@/entities/branches/model/types";

export interface Department {
  id: number;
  name: string;
  branchId: number;
  branch: Branch;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDepartmentPayload {
  name: string;
  branchId: number;
}

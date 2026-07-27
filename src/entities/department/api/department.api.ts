import { $api } from "@/shared/api";
import type {
  CreateDepartmentPayload,
  Department,
} from "../model/types";

const DEPARTMENTS_URL = "/departments";

export const fetchDepartments = async (): Promise<Department[]> => {
  const response = await $api.get<Department[]>(DEPARTMENTS_URL);
  return response.data;
};

export const fetchAvailableDepartments = async (): Promise<Department[]> => {
  const response = await $api.get<Department[]>(
    `${DEPARTMENTS_URL}/available`
  );
  return response.data;
};

export const createDepartment = async (
  payload: CreateDepartmentPayload
): Promise<Department> => {
  const response = await $api.post<Department>(DEPARTMENTS_URL, payload);
  return response.data;
};

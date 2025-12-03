import type { BranchItem } from "@/entities/user/model/types";
import { $api } from "@/shared/api";

const BRANCHES_URL = "/branches";

export const fetchBranchesList = async (): Promise<BranchItem[]> => {
  const response = await $api.get<BranchItem[]>(BRANCHES_URL);
  return response.data;
};

export const createBranchRequest = async (
  payload: any
): Promise<BranchItem> => {
  const response = await $api.post<BranchItem>(BRANCHES_URL, payload);
  return response.data;
};

export const updateBranchRequest = async (
  payload: any
): Promise<BranchItem> => {
  const { id, ...updateData } = payload;
  const response = await $api.put<BranchItem>(
    `${BRANCHES_URL}/${id}`,
    updateData
  );
  return response.data;
};

export const deleteBranchRequest = async (id: number): Promise<void> => {
  await $api.delete<void>(`${BRANCHES_URL}/${id}`);
};

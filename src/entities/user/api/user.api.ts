import { $api } from "@/shared/api";

import type {
  UserItem,
  CreateUserPayload,
  UserRegistrationResponse,
} from "../model/types";

export const registerUserRequest = async (
  payload: CreateUserPayload
): Promise<UserRegistrationResponse> => {
  const response = await $api.post<UserRegistrationResponse>(
    "/users/register",
    payload
  );
  return response.data;
};

export const fetchUsersList = async (): Promise<UserItem[]> => {
  const response = await $api.get<UserItem[]>("/users");
  return response.data;
};

export const deleteUserByIdRequest = async (id: number): Promise<void> => {
   await $api.delete(`/users/${id}`);
};

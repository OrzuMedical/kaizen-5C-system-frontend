import { $api } from "@/shared/api";

import type {
  UserItem,
  CreateUserPayload,
  UserRegistrationResponse,
  UpdateUserPayload,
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

export const updateUserRequest = async (payload: UpdateUserPayload): Promise<UserItem> => {
  const { id, ...data } = payload;
  if (!data.password) delete data.password;
  
  const response = await $api.patch<UserItem>(`/users/${id}`, data);
  return response.data;
};

export const fetchUsersList = async (): Promise<UserItem[]> => {
  const response = await $api.get<UserItem[]>("/users");
  return response.data;
};

export const deleteUserByIdRequest = async (id: number): Promise<void> => {
   await $api.delete(`/users/${id}`);
};

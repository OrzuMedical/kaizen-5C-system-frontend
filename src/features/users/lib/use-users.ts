import {
  useMutation,
  useQuery,
  type UseMutationResult,
} from "@tanstack/react-query";
import {
  registerUserRequest,
  fetchUsersList,
  deleteUserByIdRequest,
  updateUserRequest,
} from "@/entities/user/api/user.api";
import { queryClient } from "@/shared/api/query-client";
import type {
  UserItem,
  CreateUserPayload,
  UserRegistrationResponse,
} from "@/entities/user/model/types";

// Ключ для инвалидации
const USERS_LIST_KEY = ["users", "list"];

export const useUsersList = () => {
  return useQuery<UserItem[]>({
    queryKey: USERS_LIST_KEY,
    queryFn: fetchUsersList,
    staleTime: 1000 * 60 * 5,
  });
};

export const useUpdateUser = () => {
  return useMutation({
    mutationFn: updateUserRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users", "list"] });
    },
    onError: (error) => {
      console.error("User update failed:", error);
    },
  });
};

export const useRegisterUser = (): UseMutationResult<
  UserRegistrationResponse,
  unknown,
  CreateUserPayload
> => {
  return useMutation({
    mutationFn: registerUserRequest,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_LIST_KEY });
    },
    onError: (error) => {
      console.error("User registration failed:", error);
    },
  });
};

export const useDeleteUser = () => {
  return useMutation({
    mutationFn: deleteUserByIdRequest,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_LIST_KEY });
    },
    onError: (error) => {
      console.error("User deletion failed:", error);
    },
  });
};

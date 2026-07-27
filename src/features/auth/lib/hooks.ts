import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { setAccessToken } from "@/shared/lib/auth";
import { useUserStore } from "@/entities/user";
import { useNavigate } from "react-router-dom";
import { APP_PATHS } from "@/shared/constants/app-paths";
import {
  checkPasswordRequest,
  getAccessTokenByPassword,
  loginRequest,
  type LoginValues,
} from "../api/api.auth";

export const useLogin = (): UseMutationResult<
  { accessToken: string },
  unknown,
  LoginValues
> => {
  const setIsAuth = useUserStore((state) => state.setIsAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: loginRequest,
    onSuccess: (data, variables) => {
      setAccessToken(data.accessToken);
      setIsAuth(true, variables.rememberMe);
      navigate(APP_PATHS.HOME);
    },
    onError: (error) => {
      console.error("Login error:", error);
    },
  });
};

export const useLoginByPassword = (): UseMutationResult<
  { accessToken: string },
  unknown,
  { password: string; departmentName: string }
> => {
  return useMutation({
    mutationFn: async ({ password, departmentName }) => {
      return await getAccessTokenByPassword(password, departmentName);
    },
  });
};

export const useCheckPassword = (): UseMutationResult<
  {
    branchId: number | null;
    branchName: string | null;
    departments: string[];
  },
  unknown,
  string
> => {
  return useMutation({
    mutationFn: async (password: string) => {
      return await checkPasswordRequest(password);
    },
  });
};

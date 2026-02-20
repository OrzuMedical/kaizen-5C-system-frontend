import { $api } from "@/shared/api";
interface LoginResponse {
  accessToken: string;
}

export interface LoginValues {
  login: string;
  password: string;
  rememberMe: boolean;
}

export const loginRequest = async (
  data: LoginValues
): Promise<LoginResponse> => {
  const response = await $api.post<LoginResponse>("/auth/login", {
    login: data.login,
    password: data.password,
  });
  return response.data;
};



export const getAccessTokenByPassword = async (
  password: string,
  departmentName: string
): Promise<LoginResponse> => {
  const response = await $api.post<LoginResponse>(
    "/auth/get-access-token-by-password",
    {
      password,
      departmentName,
    }
  );
  return response.data;
};

export const checkPasswordRequest = async (
  password: string
): Promise<{ branchName: string | null }> => {
  const response = await $api.post<{ branchName: string | null }>(
    "/auth/check-password",
    { password }
  );
  return response.data;
};
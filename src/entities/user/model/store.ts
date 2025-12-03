import { create } from "zustand";

interface UserState {
  isAuth: boolean;
  setIsAuth: (authStatus: boolean, rememberMe?: boolean) => void;
  setDepartmentName: (name: string) => void;
  departmentName?: string;
}

const getInitialAuth = (): boolean => {
  return (
    localStorage.getItem("isAuth") === "true" ||
    sessionStorage.getItem("isAuth") === "true"
  );
};

export const useUserStore = create<UserState>((set) => ({
  isAuth: getInitialAuth(),
  setIsAuth: (authStatus, rememberMe = false) => {
    set({ isAuth: authStatus });

    if (authStatus) {
      if (rememberMe) {
        localStorage.setItem("isAuth", "true");
        sessionStorage.removeItem("isAuth");
      } else {
        sessionStorage.setItem("isAuth", "true");
        localStorage.removeItem("isAuth");
      }
    } else {
      localStorage.removeItem("isAuth");
      sessionStorage.removeItem("isAuth");
    }
  },
  setDepartmentName: (name: string) => {
    set({ departmentName: name });
  },
}));

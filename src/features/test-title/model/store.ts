import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware"; // <-- НОВЫЙ ИМПОРТ

interface TestTitleState {
  title: string;
  departmentNames: string[];
  error: string | null;
  setTitle: (newTitle: string) => void;
  setDepartmentNames: (departmentNames: string[]) => void;
  setError: (error: string | null) => void;
  resetTitle: () => void;
}

const initialState = {
  title: "",
  departmentNames: [],
  error: null,
};

export const useTestTitleStore = create(
  persist<TestTitleState>(
    (set) => ({
      title: "",
      departmentNames: [],
      error: null,
      setTitle: (newTitle) => set({ title: newTitle, error: null }),
      setDepartmentNames: (departmentNames) => set({ departmentNames }),
      setError: (error) => set({ error }),
      resetTitle: () => set(initialState),
    }),
    {
      name: "test-title-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

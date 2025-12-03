import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware"; // <-- НОВЫЙ ИМПОРТ

interface TestTitleState {
  title: string;
  error: string | null;
  setTitle: (newTitle: string) => void;
  setError: (error: string | null) => void;
  resetTitle: () => void;
}

const initialState = {
  title: "",
  error: null,
};

export const useTestTitleStore = create(
  persist<TestTitleState>(
    (set) => ({
      title: "",
      error: null,
      setTitle: (newTitle) => set({ title: newTitle, error: null }),
      setError: (error) => set({ error }),
      resetTitle: () => set(initialState),
    }),
    {
      name: "test-title-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

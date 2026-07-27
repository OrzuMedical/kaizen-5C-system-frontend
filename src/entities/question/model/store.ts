import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid"; // 💡 Для генерации уникальных ID

const moveItemInArray = <T>(
  array: T[],
  fromIndex: number,
  toIndex: number
): T[] => {
  const newArray = [...array];
  const [item] = newArray.splice(fromIndex, 1);
  newArray.splice(toIndex, 0, item);
  return newArray;
};

export interface Answer {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  text: string;
  type: "single" | "multiple";
  points: number;
  answers: Answer[];
}

export interface QuestionGroup {
  id: string;
  name: string;
  questions: Question[];
}

interface QuestionState {
  groups: QuestionGroup[];
  activeGroupId: string | null;
  setGroups: (groups: QuestionGroup[], activeGroupId?: string | null) => void;
  setActiveGroup: (id: string | null) => void;
  addGroup: (name: string) => void;
  deleteGroup: (groupId: string) => void;

  // Question Actions
  addQuestion: (groupId: string) => void;
  deleteQuestion: (groupId: string, questionId: string) => void;
  updateQuestionText: (
    groupId: string,
    questionId: string,
    text: string
  ) => void;
  updateQuestionType: (
    groupId: string,
    questionId: string,
    type: "single" | "multiple"
  ) => void;
  updateQuestionPoints: (
    groupId: string,
    questionId: string,
    points: number
  ) => void;
  reorderQuestions: (
    groupId: string,
    oldIndex: number,
    newIndex: number
  ) => void;

  addAnswer: (groupId: string, questionId: string) => void;
  deleteAnswer: (groupId: string, questionId: string, answerId: string) => void;
  updateAnswerText: (
    groupId: string,
    questionId: string,
    answerId: string,
    text: string
  ) => void;
  updateAnswerCorrectness: (
    groupId: string,
    questionId: string,
    answerId: string,
    isCorrect: boolean,
    isSingleChoice: boolean
  ) => void;
  resetGroups: () => void; // 🆕 Добавлена функция сброса
}

const createDefaultQuestion = (): Question => ({
  id: nanoid(),
  text: "",
  type: "single",
  points: 1,
  answers: [
    { id: nanoid(), text: "Да", isCorrect: true },
    { id: nanoid(), text: "Нет", isCorrect: false },
  ],
});

// 🆕 Начальное состояние для сброса
const getInitialGroupState = (): QuestionGroup[] => [
  {
    id: "1",
    name: "Начальная Группа (Основы Кайдзен)",
    questions: [createDefaultQuestion()],
  },
];

// Helper для миграции (если структура меняется)
const migrateOldQuestion = (oldQuestion: any): Question => {
  if (oldQuestion.answers && Array.isArray(oldQuestion.answers)) {
    return oldQuestion as Question;
  }
  // ... (логика миграции) ...
  return createDefaultQuestion();
};

export const useQuestionStore = create(
  persist<QuestionState>(
    (set) => ({
      // Начальные данные (для холодного старта)
      groups: getInitialGroupState(),
      activeGroupId: "1",

      // 🆕 Реализация сброса: возвращает начальное состояние
      resetGroups: () =>
        set({
          groups: getInitialGroupState(),
          activeGroupId: getInitialGroupState()[0].id,
        }),

      setGroups: (groups, activeGroupId) =>
        set({
          groups,
          activeGroupId: activeGroupId ?? groups[0]?.id ?? null,
        }),
      setActiveGroup: (id) => set({ activeGroupId: id }),
      addGroup: (name) =>
        set((state) => ({
          groups: [...state.groups, { id: nanoid(), name, questions: [] }],
        })),
      deleteGroup: (groupId) =>
        set((state) => {
          const newGroups = state.groups.filter((g) => g.id !== groupId);
          let newActiveGroupId = state.activeGroupId;
          if (state.activeGroupId === groupId) {
            newActiveGroupId = newGroups.length > 0 ? newGroups[0].id : null;
          }
          return { groups: newGroups, activeGroupId: newActiveGroupId };
        }),

      addQuestion: (groupId) =>
        set((state) => ({
          groups: state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  questions: [...group.questions, createDefaultQuestion()],
                }
              : group
          ),
        })),
      deleteQuestion: (groupId, questionId) =>
        set((state) => ({
          groups: state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  questions: group.questions.filter((q) => q.id !== questionId),
                }
              : group
          ),
        })),
      updateQuestionText: (groupId, questionId, text) =>
        set((state) => ({
          groups: state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  questions: group.questions.map((q) =>
                    q.id === questionId ? { ...q, text } : q
                  ),
                }
              : group
          ),
        })),
      updateQuestionType: (groupId, questionId, type) =>
        set((state) => ({
          groups: state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  questions: group.questions.map((q) =>
                    q.id === questionId
                      ? {
                          ...q,
                          type,
                          answers: q.answers.map((a, index) => ({
                            // Сброс/Установка правильных ответов
                            ...a,
                            isCorrect: type === "single" ? index === 0 : false,
                          })),
                        }
                      : q
                  ),
                }
              : group
          ),
        })),
      updateQuestionPoints: (groupId, questionId, points) =>
        set((state) => ({
          groups: state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  questions: group.questions.map((q) =>
                    q.id === questionId
                      ? { ...q, points: Math.max(1, points) }
                      : q
                  ),
                }
              : group
          ),
        })),
      reorderQuestions: (groupId, oldIndex, newIndex) =>
        set((state) => ({
          groups: state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  questions: moveItemInArray(
                    group.questions,
                    oldIndex,
                    newIndex
                  ),
                }
              : group
          ),
        })),

      // --- ANSWER ACTIONS ---
      addAnswer: (groupId, questionId) =>
        set((state) => ({
          groups: state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  questions: group.questions.map((q) =>
                    q.id === questionId
                      ? {
                          ...q,
                          answers: [
                            ...q.answers,
                            {
                              id: nanoid(),
                              text: `Новый ответ ${q.answers.length + 1}`,
                              isCorrect: false,
                            },
                          ],
                        }
                      : q
                  ),
                }
              : group
          ),
        })),
      deleteAnswer: (groupId, questionId, answerId) =>
        set((state) => ({
          groups: state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  questions: group.questions.map((q) =>
                    q.id === questionId
                      ? {
                          ...q,
                          answers: q.answers.filter((a) => a.id !== answerId),
                        }
                      : q
                  ),
                }
              : group
          ),
        })),
      updateAnswerText: (groupId, questionId, answerId, text) =>
        set((state) => ({
          groups: state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  questions: group.questions.map((q) =>
                    q.id === questionId
                      ? {
                          ...q,
                          answers: q.answers.map((a) =>
                            a.id === answerId ? { ...a, text } : a
                          ),
                        }
                      : q
                  ),
                }
              : group
          ),
        })),
      updateAnswerCorrectness: (
        groupId,
        questionId,
        targetAnswerId,
        isCorrect,
        isSingleChoice
      ) =>
        set((state) => ({
          groups: state.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  questions: group.questions.map((q) =>
                    q.id === questionId
                      ? {
                          ...q,
                          answers: q.answers.map((a) => {
                            if (a.id === targetAnswerId) {
                              return { ...a, isCorrect };
                            }
                            if (isSingleChoice) {
                              return { ...a, isCorrect: false }; // Сбрасываем все остальные
                            }
                            return a;
                          }),
                        }
                      : q
                  ),
                }
              : group
          ),
        })),
    }),
    {
      name: "question-groups-storage",
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: (persistedState, version) => {
        if (version === 0) {
          const state = persistedState as any;
          const migratedGroups: QuestionGroup[] = state.groups.map(
            (group: any) => ({
              ...group,
              questions: group.questions.map(migrateOldQuestion),
            })
          );

          return { ...state, groups: migratedGroups, version: 1 };
        }
        return persistedState as any;
      },
    }
  )
);

export interface AnswerItem {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface QuestionItem {
  id: string;
  text: string;
  type: "single" | "multiple" | "text";
  points: number;
  answers: AnswerItem[];
}

export interface QuestionGroup {
  id: string;
  name: string;
  questions: QuestionItem[];
}

export interface TestItem {
  id: number;
  title: string;
  groupsNames: string[];
  departmentNames: string[];
  questionsCount: number;
  createdAt: string;
  groups?: QuestionGroup[];
}

export interface TestFullDetails {
  id: number;
  title: string;
  questionsCount: number;
  groupsNames: string[];
  departmentNames: string[];
  createdAt: string;
  updatedAt: string;
  groups: QuestionGroup[];
  createdBy?: {
    id: number;
    firstName: string;
    login: string;
  };
  branchId: number | null;
}

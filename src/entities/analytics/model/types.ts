export interface FrequentError {
  questionText: string;
  incorrectCount: number;
}

export interface BranchStat {
  branchName: string;
  testsCompletedCount: number;
  averageScorePercent: number; // 0..100
}

export interface BranchReport {
  overallAverageScore: string; // formatted like '75.23'
  branchStats: BranchStat[];
}

export interface DepartmentStat {
  departmentName: string;
  averageScorePercent: number;
  testsCompletedCount: number;
}

export interface DepartmentReport {
  overallAverageScore: string;
  scope: string; // 'Global' or 'Branch ID: 123'
  departmentStats: DepartmentStat[];
  frequentErrors: FrequentError[];
  adminRecommendations: string; // AI text
}

export interface UserSolutionItem {
  id: number;
  testTitle: string;
  score: number;
  totalPointsPossible: number;
  departmentName: string;
  branchName: string;
  completedAt: string;
}

export interface ReportQueryFilters {
  startDate?: string;
  endDate?: string;
}

export interface UserTestDetails {
  solutionId: number;
  testTitle: string;
  score: number;
  totalPointsPossible: number;
  completionDate: string;
  answers: Array<{
    questionText: string;
    pointsPossible: number;
    pointsEarned: number;
    isCorrect: boolean;
    userAnswers: string[] | null;
  }>;
}

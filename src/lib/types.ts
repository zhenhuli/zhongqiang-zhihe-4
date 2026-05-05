export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
}

export interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  category: string;
  testCases: TestCase[];
  starterCode: string;
  language: string;
}

export interface Submission {
  id: string;
  problemId: string;
  userId: string;
  code: string;
  language: string;
  submittedAt: Date;
  status: "pending" | "running" | "completed" | "error";
  score: number;
  totalTestCases: number;
  passedTestCases: number;
  testCaseResults: TestCaseResult[];
  runtime: number;
  memory: number;
  errorMessage?: string;
}

export interface TestCaseResult {
  testCaseId: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  runtime: number;
  errorMessage?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

import { Submission, Problem, TestCaseResult } from "@/lib/types";
import { problems } from "@/lib/data/problems";

class MemoryStore {
  private problems: Map<string, Problem> = new Map();
  private submissions: Map<string, Submission> = new Map();
  private userSubmissions: Map<string, string[]> = new Map();

  constructor() {
    this.initializeProblems();
  }

  private initializeProblems() {
    problems.forEach((problem) => {
      this.problems.set(problem.id, problem);
    });
  }

  getProblem(id: string): Problem | undefined {
    return this.problems.get(id);
  }

  getAllProblems(): Problem[] {
    return Array.from(this.problems.values());
  }

  createSubmission(
    problemId: string,
    userId: string,
    code: string,
    language: string
  ): Submission {
    const submissionId = `sub-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const submission: Submission = {
      id: submissionId,
      problemId,
      userId,
      code,
      language,
      submittedAt: new Date(),
      status: "pending",
      score: 0,
      totalTestCases: 0,
      passedTestCases: 0,
      testCaseResults: [],
      runtime: 0,
      memory: 0,
    };

    this.submissions.set(submissionId, submission);

    if (!this.userSubmissions.has(userId)) {
      this.userSubmissions.set(userId, []);
    }
    this.userSubmissions.get(userId)!.push(submissionId);

    return submission;
  }

  getSubmission(id: string): Submission | undefined {
    return this.submissions.get(id);
  }

  updateSubmission(
    id: string,
    updates: Partial<Submission>
  ): Submission | undefined {
    const submission = this.submissions.get(id);
    if (!submission) return undefined;

    const updatedSubmission = { ...submission, ...updates };
    this.submissions.set(id, updatedSubmission);
    return updatedSubmission;
  }

  getUserSubmissions(userId: string): Submission[] {
    const submissionIds = this.userSubmissions.get(userId) || [];
    return submissionIds
      .map((id) => this.submissions.get(id))
      .filter((sub): sub is Submission => sub !== undefined)
      .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
  }

  getProblemSubmissions(problemId: string, userId?: string): Submission[] {
    const submissions = Array.from(this.submissions.values()).filter(
      (sub) => sub.problemId === problemId
    );

    if (userId) {
      return submissions.filter((sub) => sub.userId === userId);
    }

    return submissions;
  }
}

export const store = new MemoryStore();

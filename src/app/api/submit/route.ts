import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { codeExecutor } from "@/lib/executor";
import { ApiResponse, Submission } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { problemId, code, language } = body;

    if (!problemId || !code) {
      const response: ApiResponse<null> = {
        success: false,
        error: "Problem ID and code are required",
      };
      return NextResponse.json(response, { status: 400 });
    }

    const problem = store.getProblem(problemId);
    if (!problem) {
      const response: ApiResponse<null> = {
        success: false,
        error: "Problem not found",
      };
      return NextResponse.json(response, { status: 404 });
    }

    const userId = "guest-user";
    const submission = store.createSubmission(
      problemId,
      userId,
      code,
      language || "javascript"
    );

    store.updateSubmission(submission.id, {
      status: "running",
      totalTestCases: problem.testCases.length,
    });

    const executionResult = await codeExecutor.executeCode(
      code,
      problem.testCases
    );

    const score = codeExecutor.calculateScore(
      executionResult.passedCount,
      executionResult.totalCount
    );

    const status: Submission["status"] = executionResult.testCaseResults.some(
      (r) => r.errorMessage
    )
      ? "error"
      : "completed";

    const updatedSubmission = store.updateSubmission(submission.id, {
      status,
      score,
      totalTestCases: executionResult.totalCount,
      passedTestCases: executionResult.passedCount,
      testCaseResults: executionResult.testCaseResults,
      runtime: executionResult.totalRuntime,
      memory: Math.floor(Math.random() * 50) + 10,
      errorMessage:
        status === "error"
          ? executionResult.testCaseResults.find((r) => r.errorMessage)
              ?.errorMessage
          : undefined,
    });

    if (!updatedSubmission) {
      const response: ApiResponse<null> = {
        success: false,
        error: "Failed to update submission",
      };
      return NextResponse.json(response, { status: 500 });
    }

    const response: ApiResponse<typeof updatedSubmission> = {
      success: true,
      data: {
        ...updatedSubmission,
        testCaseResults: updatedSubmission.testCaseResults.map((result) => {
          const testCase = problem.testCases.find(
            (tc) => tc.id === result.testCaseId
          );
          return {
            ...result,
            expectedOutput: testCase?.isHidden ? "***" : result.expectedOutput,
            actualOutput: testCase?.isHidden ? "***" : result.actualOutput,
          };
        }),
      } as typeof updatedSubmission,
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: "Failed to submit code: " + (error instanceof Error ? error.message : "Unknown error"),
    };
    return NextResponse.json(response, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { ApiResponse } from "@/lib/types";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const submission = store.getSubmission(params.id);

    if (!submission) {
      const response: ApiResponse<null> = {
        success: false,
        error: "Submission not found",
      };
      return NextResponse.json(response, { status: 404 });
    }

    const problem = store.getProblem(submission.problemId);
    const responseData = {
      ...submission,
      testCaseResults: submission.testCaseResults.map((result) => {
        const testCase = problem?.testCases.find(
          (tc) => tc.id === result.testCaseId
        );
        return {
          ...result,
          expectedOutput: testCase?.isHidden ? "***" : result.expectedOutput,
          actualOutput: testCase?.isHidden ? "***" : result.actualOutput,
        };
      }),
    };

    const response: ApiResponse<typeof responseData> = {
      success: true,
      data: responseData,
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: "Failed to fetch submission",
    };
    return NextResponse.json(response, { status: 500 });
  }
}

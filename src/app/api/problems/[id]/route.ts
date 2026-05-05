import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { ApiResponse } from "@/lib/types";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const problem = store.getProblem(params.id);

    if (!problem) {
      const response: ApiResponse<null> = {
        success: false,
        error: "Problem not found",
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse<typeof problem> = {
      success: true,
      data: {
        ...problem,
        testCases: problem.testCases.filter((tc) => !tc.isHidden).map((tc) => ({
          id: tc.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
        })),
      } as typeof problem,
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: "Failed to fetch problem",
    };
    return NextResponse.json(response, { status: 500 });
  }
}

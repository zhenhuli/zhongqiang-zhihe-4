import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { ApiResponse } from "@/lib/types";

export async function GET() {
  try {
    const problems = store.getAllProblems();
    
    const response: ApiResponse<typeof problems> = {
      success: true,
      data: problems.map((problem) => ({
        id: problem.id,
        title: problem.title,
        difficulty: problem.difficulty,
        category: problem.category,
        description: problem.description,
        language: problem.language,
        starterCode: problem.starterCode,
        testCases: problem.testCases.filter((tc) => !tc.isHidden).map((tc) => ({
          id: tc.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
        })),
      })),
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: "Failed to fetch problems",
    };
    return NextResponse.json(response, { status: 500 });
  }
}

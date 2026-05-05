import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { ApiResponse } from "@/lib/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const problemId = searchParams.get("problemId");
    const userId = "guest-user";

    let submissions;

    if (problemId) {
      submissions = store.getProblemSubmissions(problemId, userId);
    } else {
      submissions = store.getUserSubmissions(userId);
    }

    const response: ApiResponse<typeof submissions> = {
      success: true,
      data: submissions,
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: "Failed to fetch submissions",
    };
    return NextResponse.json(response, { status: 500 });
  }
}

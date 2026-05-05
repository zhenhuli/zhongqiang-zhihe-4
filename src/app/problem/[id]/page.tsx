"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
}

interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard";
  category: string;
  testCases: TestCase[];
  starterCode: string;
  language: string;
}

interface TestCaseResult {
  testCaseId: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  runtime: number;
  errorMessage?: string;
}

interface SubmissionResult {
  id: string;
  status: "pending" | "running" | "completed" | "error";
  score: number;
  totalTestCases: number;
  passedTestCases: number;
  testCaseResults: TestCaseResult[];
  runtime: number;
  memory: number;
  errorMessage?: string;
}

export default function ProblemPage() {
  const params = useParams();
  const router = useRouter();
  const problemId = params.id as string;

  const [problem, setProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [activeTab, setActiveTab] = useState<"description" | "result">("description");

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const response = await fetch(`/api/problems/${problemId}`);
        const data = await response.json();
        if (data.success) {
          setProblem(data.data);
          setCode(data.data.starterCode);
        } else {
          setError(data.error || "获取题目详情失败");
        }
      } catch (err) {
        setError("获取题目详情失败，请稍后重试");
      } finally {
        setLoading(false);
      }
    };

    if (problemId) {
      fetchProblem();
    }
  }, [problemId]);

  const handleSubmit = async () => {
    if (!code.trim() || !problemId) return;

    setIsSubmitting(true);
    setResult(null);
    setActiveTab("result");

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          problemId,
          code,
          language: "javascript",
        }),
      });

      const data = await response.json();
      if (data.success) {
        setResult(data.data);
      } else {
        setError(data.error || "提交失败");
      }
    } catch (err) {
      setError("提交失败，请稍后重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "hard":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "简单";
      case "medium":
        return "中等";
      case "hard":
        return "困难";
      default:
        return "未知";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center bg-red-50 border border-red-200 rounded-lg p-8 max-w-md">
          <svg
            className="w-12 h-12 text-red-500 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h2 className="text-xl font-semibold text-red-800 mb-2">错误</h2>
          <p className="text-red-600">{error || "题目不存在"}</p>
          <Link
            href="/"
            className="inline-block mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            返回题目列表
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link
                href="/"
                className="flex items-center text-gray-600 hover:text-gray-900 mr-6"
              >
                <svg
                  className="w-5 h-5 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                返回
              </Link>
              <h1 className="text-xl font-bold text-gray-900">
                {problem.id}. {problem.title}
              </h1>
              <span
                className={`ml-3 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getDifficultyColor(
                  problem.difficulty
                )}`}
              >
                {getDifficultyText(problem.difficulty)}
              </span>
              <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                {problem.category}
              </span>
            </div>
            <Link
              href="/submissions"
              className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              提交记录
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-screen max-h-[calc(100vh-140px)]">
          <div className="bg-white rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="border-b border-gray-200">
              <nav className="flex -mb-px">
                <button
                  onClick={() => setActiveTab("description")}
                  className={`px-6 py-3 text-sm font-medium ${
                    activeTab === "description"
                      ? "border-b-2 border-blue-500 text-blue-600"
                      : "text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  题目描述
                </button>
                <button
                  onClick={() => setActiveTab("result")}
                  className={`px-6 py-3 text-sm font-medium ${
                    activeTab === "result"
                      ? "border-b-2 border-blue-500 text-blue-600"
                      : "text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  测试结果
                  {result && (
                    <span
                      className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                        result.status === "completed" && result.score === 100
                          ? "bg-green-100 text-green-800"
                          : result.status === "error"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {result.status === "completed"
                        ? result.score === 100
                          ? "通过"
                          : `${result.score}分`
                        : result.status === "error"
                        ? "错误"
                        : "运行中"}
                    </span>
                  )}
                </button>
              </nav>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === "description" ? (
                <div className="prose max-w-none">
                  <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                    {problem.description}
                  </div>

                  {problem.testCases.length > 0 && (
                    <div className="mt-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        示例测试用例
                      </h3>
                      {problem.testCases.map((testCase, index) => (
                        <div
                          key={testCase.id}
                          className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200"
                        >
                          <p className="text-sm font-medium text-gray-700 mb-2">
                            用例 {index + 1}:
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs text-gray-500 mb-1">输入:</p>
                              <pre className="text-sm bg-gray-100 p-2 rounded overflow-x-auto">
                                {testCase.input}
                              </pre>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 mb-1">期望输出:</p>
                              <pre className="text-sm bg-gray-100 p-2 rounded overflow-x-auto">
                                {testCase.expectedOutput}
                              </pre>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  {isSubmitting ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                      <p className="text-gray-600">代码运行中，请稍候...</p>
                    </div>
                  ) : result ? (
                    <div>
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                result.status === "completed" && result.score === 100
                                  ? "bg-green-100"
                                  : result.status === "error"
                                  ? "bg-red-100"
                                  : "bg-yellow-100"
                              }`}
                            >
                              {result.status === "completed" && result.score === 100 ? (
                                <svg
                                  className="w-6 h-6 text-green-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                              ) : result.status === "error" ? (
                                <svg
                                  className="w-6 h-6 text-red-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                  />
                                </svg>
                              ) : (
                                <svg
                                  className="w-6 h-6 text-yellow-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                              )}
                            </div>
                            <div className="ml-3">
                              <p className="text-lg font-semibold text-gray-900">
                                {result.status === "completed"
                                  ? result.score === 100
                                    ? "恭喜！全部通过"
                                    : `部分通过，得分 ${result.score} 分`
                                  : result.status === "error"
                                  ? "运行错误"
                                  : "运行中"}
                              </p>
                              {result.errorMessage && (
                                <p className="text-sm text-red-600 mt-1">
                                  {result.errorMessage}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex space-x-6">
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900">
                                {result.passedTestCases}/{result.totalTestCases}
                              </p>
                              <p className="text-xs text-gray-500">通过用例</p>
                            </div>
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900">
                                {result.runtime}ms
                              </p>
                              <p className="text-xs text-gray-500">执行时间</p>
                            </div>
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900">
                                {result.memory}MB
                              </p>
                              <p className="text-xs text-gray-500">内存消耗</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">
                          测试用例详情
                        </h3>
                        <div className="space-y-3">
                          {result.testCaseResults.map((testResult, index) => (
                            <div
                              key={testResult.testCaseId}
                              className={`p-4 rounded-lg border ${
                                testResult.passed
                                  ? "bg-green-50 border-green-200"
                                  : "bg-red-50 border-red-200"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center">
                                  {testResult.passed ? (
                                    <svg
                                      className="w-5 h-5 text-green-500 mr-2"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                  ) : (
                                    <svg
                                      className="w-5 h-5 text-red-500 mr-2"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                      />
                                    </svg>
                                  )}
                                  <span className="font-medium text-gray-700">
                                    用例 {index + 1}
                                  </span>
                                </div>
                                <span className="text-xs text-gray-500">
                                  {testResult.runtime}ms
                                </span>
                              </div>

                              {!testResult.passed && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                                  <div>
                                    <p className="text-xs text-gray-500 mb-1">
                                      期望输出:
                                    </p>
                                    <pre className="text-sm bg-gray-100 p-2 rounded overflow-x-auto">
                                      {testResult.expectedOutput}
                                    </pre>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500 mb-1">
                                      实际输出:
                                    </p>
                                    <pre className="text-sm bg-gray-100 p-2 rounded overflow-x-auto">
                                      {testResult.actualOutput}
                                    </pre>
                                  </div>
                                </div>
                              )}

                              {testResult.errorMessage && (
                                <div className="mt-3">
                                  <p className="text-xs text-gray-500 mb-1">
                                    错误信息:
                                  </p>
                                  <pre className="text-sm bg-red-100 p-2 rounded overflow-x-auto text-red-700">
                                    {testResult.errorMessage}
                                  </pre>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                      <svg
                        className="w-16 h-16 mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <p>点击"提交运行"按钮查看测试结果</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="border-b border-gray-200 px-6 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-700">
                    语言:
                  </span>
                  <span className="ml-2 px-3 py-1 bg-gray-100 rounded text-sm text-gray-600">
                    JavaScript
                  </span>
                </div>
                <button
                  onClick={() => setCode(problem.starterCode)}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  重置代码
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-full p-6 font-mono text-sm bg-gray-900 text-green-400 resize-none focus:outline-none"
                placeholder="在这里编写你的代码..."
                spellCheck={false}
              />
            </div>

            <div className="border-t border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    {code.length} 字符
                  </span>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !code.trim()}
                  className={`flex items-center px-6 py-2 rounded-lg font-medium ${
                    isSubmitting || !code.trim()
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      运行中...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      提交运行
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

import { TestCase, TestCaseResult } from "@/lib/types";

interface ExecutionResult {
  success: boolean;
  output: string;
  error?: string;
  runtime: number;
}

class CodeExecutor {
  async executeCode(
    code: string,
    testCases: TestCase[]
  ): Promise<{ testCaseResults: TestCaseResult[]; totalRuntime: number; passedCount: number; totalCount: number }> {
    const testCaseResults: TestCaseResult[] = [];
    let totalRuntime = 0;
    let passedCount = 0;

    for (const testCase of testCases) {
      const result = await this.runSingleTest(code, testCase);
      testCaseResults.push(result);
      totalRuntime += result.runtime;

      if (result.passed) {
        passedCount++;
      }
    }

    return {
      testCaseResults,
      totalRuntime,
      passedCount,
      totalCount: testCases.length,
    };
  }

  private async runSingleTest(
    code: string,
    testCase: TestCase
  ): Promise<TestCaseResult> {
    const startTime = Date.now();
    let actualOutput = "";
    let errorMessage: string | undefined;
    let passed = false;

    try {
      const executionResult = await this.safeExecute(code, testCase.input);
      actualOutput = executionResult.output;

      if (executionResult.success) {
        passed = this.compareOutputs(actualOutput, testCase.expectedOutput);
      } else {
        errorMessage = executionResult.error;
      }
    } catch (error) {
      errorMessage = error instanceof Error ? error.message : "Unknown error";
    }

    const runtime = Date.now() - startTime;

    return {
      testCaseId: testCase.id,
      passed,
      actualOutput,
      expectedOutput: testCase.expectedOutput,
      runtime,
      errorMessage,
    };
  }

  private async safeExecute(
    code: string,
    input: string
  ): Promise<ExecutionResult> {
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        resolve({
          success: false,
          output: "",
          error: "Time Limit Exceeded",
          runtime: 3000,
        });
      }, 3000);

      try {
        const inputObj = JSON.parse(input);
        const functionName = this.extractFunctionName(code);

        if (!functionName) {
          clearTimeout(timeout);
          resolve({
            success: false,
            output: "",
            error: "Could not find function definition in code",
            runtime: Date.now() - Date.now(),
          });
          return;
        }

        const wrappedCode = `
          ${code}
          
          const inputs = ${JSON.stringify(inputObj)};
          const args = Object.values(inputs);
          const result = ${functionName}(...args);
          console.log(JSON.stringify(result));
        `;

        const startTime = Date.now();
        const logs: string[] = [];
        const originalLog = console.log;
        console.log = (...args) => {
          logs.push(args.map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
          ).join(' '));
        };

        try {
          const func = new Function(wrappedCode);
          func();
          
          const output = logs.join('\n') || "";
          console.log = originalLog;
          
          clearTimeout(timeout);
          resolve({
            success: true,
            output,
            runtime: Date.now() - startTime,
          });
        } catch (error) {
          console.log = originalLog;
          clearTimeout(timeout);
          resolve({
            success: false,
            output: "",
            error: error instanceof Error ? error.message : "Execution error",
            runtime: Date.now() - startTime,
          });
        }
      } catch (error) {
        clearTimeout(timeout);
        resolve({
          success: false,
          output: "",
          error: `Input parsing error: ${error instanceof Error ? error.message : "Unknown error"}`,
          runtime: 0,
        });
      }
    });
  }

  private extractFunctionName(code: string): string | null {
    const functionMatch = code.match(/function\s+(\w+)/);
    if (functionMatch) {
      return functionMatch[1];
    }

    const arrowMatch = code.match(/(const|let|var)\s+(\w+)\s*=\s*(async\s*)?\(/);
    if (arrowMatch) {
      return arrowMatch[2];
    }

    return null;
  }

  private compareOutputs(actual: string, expected: string): boolean {
    try {
      const actualParsed = JSON.parse(actual.trim());
      const expectedParsed = JSON.parse(expected.trim());

      if (Array.isArray(actualParsed) && Array.isArray(expectedParsed)) {
        if (actualParsed.length !== expectedParsed.length) return false;
        
        const sortedActual = [...actualParsed].sort((a, b) => {
          if (typeof a === 'number' && typeof b === 'number') return a - b;
          return String(a).localeCompare(String(b));
        });
        const sortedExpected = [...expectedParsed].sort((a, b) => {
          if (typeof a === 'number' && typeof b === 'number') return a - b;
          return String(a).localeCompare(String(b));
        });
        
        return JSON.stringify(sortedActual) === JSON.stringify(sortedExpected) ||
               JSON.stringify(actualParsed) === JSON.stringify(expectedParsed);
      }

      return JSON.stringify(actualParsed) === JSON.stringify(expectedParsed);
    } catch {
      return actual.trim() === expected.trim();
    }
  }

  calculateScore(passedCount: number, totalCount: number): number {
    if (totalCount === 0) return 0;
    return Math.round((passedCount / totalCount) * 100);
  }
}

export const codeExecutor = new CodeExecutor();

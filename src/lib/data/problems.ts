import { Problem } from "@/lib/types";

export const problems: Problem[] = [
  {
    id: "1",
    title: "两数之和",
    description: `给定一个整数数组 nums 和一个整数目标值 target，请你在该数组中找出和为目标值的那两个整数，并返回它们的数组下标。

你可以假设每种输入只会对应一个答案，并且你不能使用两次相同的元素。

你可以按任意顺序返回答案。

示例 1：
输入：nums = [2,7,11,15], target = 9
输出：[0,1]
解释：因为 nums[0] + nums[1] == 9 ，返回 [0, 1] 。

示例 2：
输入：nums = [3,2,4], target = 6
输出：[1,2]

示例 3：
输入：nums = [3,3], target = 6
输出：[0,1]`,
    difficulty: "easy",
    category: "数组",
    language: "javascript",
    starterCode: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
    // 在这里编写你的代码
    
}`,
    testCases: [
      {
        id: "tc-1",
        input: '{"nums": [2,7,11,15], "target": 9}',
        expectedOutput: "[0,1]",
        isHidden: false,
      },
      {
        id: "tc-2",
        input: '{"nums": [3,2,4], "target": 6}',
        expectedOutput: "[1,2]",
        isHidden: false,
      },
      {
        id: "tc-3",
        input: '{"nums": [3,3], "target": 6}',
        expectedOutput: "[0,1]",
        isHidden: false,
      },
      {
        id: "tc-4",
        input: '{"nums": [1,2,3,4,5], "target": 9}',
        expectedOutput: "[3,4]",
        isHidden: true,
      },
      {
        id: "tc-5",
        input: '{"nums": [0,4,3,0], "target": 0}',
        expectedOutput: "[0,3]",
        isHidden: true,
      },
    ],
  },
  {
    id: "2",
    title: "回文数",
    description: `给你一个整数 x ，如果 x 是一个回文整数，返回 true ；否则，返回 false 。

回文数是指正序（从左向右）和倒序（从右向左）读都是一样的整数。

例如，121 是回文，而 123 不是。

示例 1：
输入：x = 121
输出：true

示例 2：
输入：x = -121
输出：false
解释：从左向右读, 为 -121 。 从右向左读, 为 121- 。因此它不是一个回文数。

示例 3：
输入：x = 10
输出：false
解释：从右向左读, 为 01 。因此它不是一个回文数。`,
    difficulty: "easy",
    category: "数学",
    language: "javascript",
    starterCode: `/**
 * @param {number} x
 * @return {boolean}
 */
function isPalindrome(x) {
    // 在这里编写你的代码
    
}`,
    testCases: [
      {
        id: "tc-1",
        input: '{"x": 121}',
        expectedOutput: "true",
        isHidden: false,
      },
      {
        id: "tc-2",
        input: '{"x": -121}',
        expectedOutput: "false",
        isHidden: false,
      },
      {
        id: "tc-3",
        input: '{"x": 10}',
        expectedOutput: "false",
        isHidden: false,
      },
      {
        id: "tc-4",
        input: '{"x": 0}',
        expectedOutput: "true",
        isHidden: true,
      },
      {
        id: "tc-5",
        input: '{"x": 12321}',
        expectedOutput: "true",
        isHidden: true,
      },
    ],
  },
  {
    id: "3",
    title: "最长公共前缀",
    description: `编写一个函数来查找字符串数组中的最长公共前缀。

如果不存在公共前缀，返回空字符串 ""。

示例 1：
输入：strs = ["flower","flow","flight"]
输出："fl"

示例 2：
输入：strs = ["dog","racecar","car"]
输出：""
解释：输入不存在公共前缀。`,
    difficulty: "easy",
    category: "字符串",
    language: "javascript",
    starterCode: `/**
 * @param {string[]} strs
 * @return {string}
 */
function longestCommonPrefix(strs) {
    // 在这里编写你的代码
    
}`,
    testCases: [
      {
        id: "tc-1",
        input: '{"strs": ["flower","flow","flight"]}',
        expectedOutput: '"fl"',
        isHidden: false,
      },
      {
        id: "tc-2",
        input: '{"strs": ["dog","racecar","car"]}',
        expectedOutput: '""',
        isHidden: false,
      },
      {
        id: "tc-3",
        input: '{"strs": ["a"]}',
        expectedOutput: '"a"',
        isHidden: true,
      },
      {
        id: "tc-4",
        input: '{"strs": ["",""]}',
        expectedOutput: '""',
        isHidden: true,
      },
    ],
  },
];

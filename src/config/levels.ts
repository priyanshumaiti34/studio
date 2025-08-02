
export type ChallengeType = 
  | 'java_coding' 
  | 'quiz_cricket' 
  | 'quiz_math' 
  | 'quiz_physics' 
  | 'puzzle_riddle';

export interface QuizItem {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface LevelDetail {
  id: string; 
  title: string;
  description: string; 
  challengeType: ChallengeType;
  starterCode?: string; 
  language?: 'java'; 
  difficulty: 'easy' | 'medium' | 'hard'; // 'hard' can be interpreted as 'tricky' by UI
  tags?: string[];
  
  quizTopic?: string; 
  puzzleType?: 'riddle' | 'logic_puzzle' | 'word_puzzle'; 

  quizItems?: QuizItem[]; 
  quizItemCount?: number; // Should be 10 for multi-question quizzes
}

export interface LevelSet {
  id: string; 
  name: string; 
  description: string; 
  levels: LevelDetail[]; 
}

const getLevelId = (setNumber: number, levelNumber: number) => `set${setNumber}_level${levelNumber}`;

export const codeGolfLevels: LevelSet[] = [
  {
    id: 'set1',
    name: 'Foundations & Fun',
    description: 'Build your basics with Java coding and intriguing quizzes/puzzles. (Target: 15 Challenges)',
    levels: [
      { id: getLevelId(1, 1), title: 'Java: Sum of Two Numbers', description: 'Write a Java function `public static int sum(int a, int b)` that returns the sum of two integers.\n\nExample 1:\nInput: a = 2, b = 3\nOutput: 5\n\nExample 2:\nInput: a = -1, b = 1\nOutput: 0', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static int sum(int a, int b) {\n        // Your code here\n        return 0;\n    }\n}', language: 'java', difficulty: 'easy', tags: ['java', 'basics', 'math'] },
      { id: getLevelId(1, 2), title: 'Java: String Reversal', description: 'Write a Java function `public static String reverseString(String str)` that returns the reversed string.\n\nExample 1:\nInput: "hello"\nOutput: "olleh"\n\nExample 2:\nInput: "Java"\nOutput: "avaJ"', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static String reverseString(String str) {\n        // Your code here\n        return "";\n    }\n}', language: 'java', difficulty: 'easy', tags: ['java', 'string'] },
      { id: getLevelId(1, 3), title: 'Java: Factorial (Iterative)', description: 'Write an iterative Java function `public static long factorial(int n)` that calculates the factorial of n (assume n >= 0). Handle n=0 correctly (0! = 1).\n\nExample 1:\nInput: 5\nOutput: 120\n\nExample 2:\nInput: 0\nOutput: 1', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static long factorial(int n) {\n        if (n < 0) throw new IllegalArgumentException("Factorial not defined for negative numbers");\n        // Your code here\n        return 1;\n    }\n}', language: 'java', difficulty: 'medium', tags: ['java', 'iteration', 'math'] },
      { id: getLevelId(1, 4), title: 'Cricket Quiz: Tricky Rules', description: 'Test your knowledge of nuanced cricket rules. Answer 10 tricky questions.', challengeType: 'quiz_cricket', difficulty: 'hard', quizTopic: 'Cricket Rules and Obscurities', quizItemCount: 10 },
      { id: getLevelId(1, 5), title: 'Math Quiz: Logic & Patterns', description: 'A quiz on mathematical logic and number patterns. Answer 10 challenging questions. Expressions might use LaTeX.', challengeType: 'quiz_math', difficulty: 'hard', quizTopic: 'Logic and Sequences', quizItemCount: 10 },
      { id: getLevelId(1, 6), title: 'Physics Quiz: Conceptual Puzzlers', description: 'Challenging conceptual physics questions. Answer 10 puzzlers. Expressions might use LaTeX.', challengeType: 'quiz_physics', difficulty: 'hard', quizTopic: 'Conceptual Physics Challenges', quizItemCount: 10 },
      { id: getLevelId(1, 7), title: 'Riddle Me This: Advanced', description: 'A challenging riddle requiring lateral thinking.', challengeType: 'puzzle_riddle', difficulty: 'hard', puzzleType: 'riddle' },
      { id: getLevelId(1, 8), title: 'Java: Check Palindrome', description: 'Write `public static boolean isPalindrome(String str)` that checks if a string is a palindrome (reads the same forwards and backwards), ignoring case and non-alphanumeric characters.\n\nExample:\nInput: "A man, a plan, a canal: Panama"\nOutput: true', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static boolean isPalindrome(String str) {\n        // Your code here\n        return false;\n    }\n}', language: 'java', difficulty: 'medium', tags: ['java', 'string', 'palindrome'] },
      { id: getLevelId(1, 9), title: 'Puzzle: The Missing Dollar', description: 'A classic logic puzzle involving a hotel bill.', challengeType: 'puzzle_riddle', difficulty: 'medium', puzzleType: 'logic_puzzle', topic: 'Classic Logic Puzzles' },
      { id: getLevelId(1, 10), title: 'Java: FizzBuzz Advanced', description: 'Write `public static String fizzBuzzValue(int n, int fizzNum, int buzzNum)`. Returns "Fizz", "Buzz", "FizzBuzz", or number as String, using custom fizzNum and buzzNum.\n\nExample:\nInput: n=15, fizzNum=3, buzzNum=5\nOutput: "FizzBuzz"', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static String fizzBuzzValue(int n, int fizzNum, int buzzNum) {\n        // Your code here\n        return String.valueOf(n);\n    }\n}', language: 'java', difficulty: 'medium', tags: ['java', 'logic', 'conditional'] },
      { id: getLevelId(1, 11), title: 'Easy Cricket Trivia', description: '10 easy cricket trivia questions.', challengeType: 'quiz_cricket', difficulty: 'easy', quizTopic: 'General Cricket Knowledge', quizItemCount: 10 },
      { id: getLevelId(1, 12), title: 'Basic Math Operations', description: '10 easy math questions on basic operations. LaTeX may be used.', challengeType: 'quiz_math', difficulty: 'easy', quizTopic: 'Arithmetic', quizItemCount: 10 },
      { id: getLevelId(1, 13), title: 'Simple Physics Facts', description: '10 easy physics questions on common facts. LaTeX may be used.', challengeType: 'quiz_physics', difficulty: 'easy', quizTopic: 'Basic Physics', quizItemCount: 10 },
      { id: getLevelId(1, 14), title: 'Java: Find Max in Array', description: 'Write `public static int findMax(int[] arr)` that returns the maximum value in an integer array. Assume array is not empty.\n\nExample:\nInput: [1, 5, 2, 8, 3]\nOutput: 8', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static int findMax(int[] arr) {\n        // Your code here\n        return 0;\n    }\n}', language: 'java', difficulty: 'easy', tags: ['java', 'array', 'iteration'] },
      { id: getLevelId(1, 15), title: 'Word Puzzle: Anagrams', description: 'A tricky anagram puzzle.', challengeType: 'puzzle_riddle', difficulty: 'medium', puzzleType: 'word_puzzle', topic: 'Anagrams' },
    ]
  },
  {
    id: 'set2',
    name: 'Algorithms & Acumen',
    description: 'Dive deeper into Java algorithms and test your analytical skills. (Target: 15 Challenges)',
    levels: [
      { id: getLevelId(2, 1), title: 'Java: Implement Bubble Sort', description: 'Implement a full Bubble Sort algorithm on `int[] arr`. The array should be sorted in place. `public static void bubbleSort(int[] arr)`\n\nExample:\nInput: [5, 1, 4, 2, 8]\nOutput: (array modified to) [1, 2, 4, 5, 8]', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static void bubbleSort(int[] arr) {\n        // Your code here to sort the array in place\n    }\n}', language: 'java', difficulty: 'medium', tags: ['java', 'sorting', 'array', 'algorithm'] },
      { id: getLevelId(2, 2), title: 'Cricket Quiz: World Cup Deep Dive', description: '10 In-depth questions about Cricket World Cups.', challengeType: 'quiz_cricket', difficulty: 'hard', quizTopic: 'Cricket World Cups Advanced', quizItemCount: 10 },
      { id: getLevelId(2, 3), title: 'Math Quiz: Advanced Algebra/Pre-Calc', description: '10 Challenging algebra and pre-calculus problems. Expressions might use LaTeX.', challengeType: 'quiz_math', difficulty: 'hard', quizTopic: 'Advanced Algebra', quizItemCount: 10 },
      { id: getLevelId(2, 4), title: 'Physics Quiz: Thermo & E/M', description: '10 Hard questions on thermodynamics or electromagnetism. Expressions might use LaTeX.', challengeType: 'quiz_physics', difficulty: 'hard', quizTopic: 'Thermodynamics and Electromagnetism', quizItemCount: 10 },
      { id: getLevelId(2, 5), title: 'Java: Binary Search (Iterative)', description: 'Implement `public static int binarySearch(int[] sortedArray, int key)` iteratively.\n\nExample:\nInput: sortedArray = [2, 5, 7, 8, 11, 12], key = 13\nOutput: -1 (or index if found)', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static int binarySearch(int[] sortedArray, int key) {\n        // Your code here\n        return -1;\n    }\n}', language: 'java', difficulty: 'medium', tags: ['java', 'search', 'algorithm'] },
      { id: getLevelId(2, 6), title: 'Riddle: Ages of Children', description: 'A classic mathematical riddle involving ages.', challengeType: 'puzzle_riddle', difficulty: 'hard', puzzleType: 'logic_puzzle', topic: 'Mathematical Riddles' },
      { id: getLevelId(2, 7), title: 'Java: Two Sum Problem', description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`. Assume exactly one solution, and you may not use the same element twice. `public static int[] twoSum(int[] nums, int target)`\n\nExample:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static int[] twoSum(int[] nums, int target) {\n        // Your code here\n        return new int[2];\n    }\n}', language: 'java', difficulty: 'medium', tags: ['java', 'array', 'hashmap'] },
      { id: getLevelId(2, 8), title: 'Medium Cricket Trivia', description: '10 medium difficulty cricket trivia questions.', challengeType: 'quiz_cricket', difficulty: 'medium', quizTopic: 'Cricket History & Players', quizItemCount: 10 },
      { id: getLevelId(2, 9), title: 'Geometry Basics Quiz', description: '10 medium difficulty geometry questions. LaTeX may be used.', challengeType: 'quiz_math', difficulty: 'medium', quizTopic: 'Geometry', quizItemCount: 10 },
      { id: getLevelId(2, 10), title: 'Optics & Waves Quiz', description: '10 medium difficulty physics questions on optics/waves. LaTeX may be used.', challengeType: 'quiz_physics', difficulty: 'medium', quizTopic: 'Optics and Waves', quizItemCount: 10 },
      { id: getLevelId(2, 11), title: 'Java: String Compression', description: 'Implement `public static String compressString(String str)` to perform basic string compression using counts of repeated characters. E.g., "aabcccccaaa" becomes "a2b1c5a3". If compressed string not smaller, return original.\n\nExample:\nInput: "aabcccccaaa"\nOutput: "a2b1c5a3"', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static String compressString(String str) {\n        // Your code here\n        return str;\n    }\n}', language: 'java', difficulty: 'hard', tags: ['java', 'string', 'compression'] },
      { id: getLevelId(2, 12), title: 'Puzzle: Einstein\'s Riddle Variant', description: 'A challenging logic grid puzzle.', challengeType: 'puzzle_riddle', difficulty: 'hard', puzzleType: 'logic_puzzle', topic: 'Grid Puzzles' },
      { id: getLevelId(2, 13), title: 'Java: Check for Balanced Parentheses', description: 'Write `public static boolean isBalanced(String s)` that checks if a string of parentheses `(){}[]` is balanced.\n\nExample:\nInput: "([{}])"\nOutput: true', challengeType: 'java_coding', starterCode: 'import java.util.Stack;\n\npublic class Solution {\n    public static boolean isBalanced(String s) {\n        // Your code here\n        return false;\n    }\n}', language: 'java', difficulty: 'medium', tags: ['java', 'stack', 'string'] },
       { id: getLevelId(2, 14), title: 'Advanced Cricket Stats', description: '10 hard questions about cricket statistics and analytics.', challengeType: 'quiz_cricket', difficulty: 'hard', quizTopic: 'Cricket Statistics', quizItemCount: 10 },
       { id: getLevelId(2, 15), title: 'Calculus Teasers', description: '10 hard calculus questions. LaTeX expected.', challengeType: 'quiz_math', difficulty: 'hard', quizTopic: 'Calculus', quizItemCount: 10 },
    ]
  },
  {
    id: 'set3',
    name: 'Mastery & Mind-bogglers',
    description: 'Truly advanced Java challenges and brain-teasing puzzles. (Target: 15 Challenges)',
    levels: [
       { id: getLevelId(3, 1), title: 'Java: Implement Merge Sort', description: 'Implement Merge Sort for `int[] arr`. `public static void mergeSort(int[] arr)` This will likely require helper methods.\n\nExample:\nInput: [12, 11, 13, 5, 6, 7]\nOutput: (array modified to) [5, 6, 7, 11, 12, 13]', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public static void mergeSort(int[] arr) {\n        // Your code here for merge sort (likely recursive with a merge helper)\n    }\n    // private static void mergeHelper(int[] arr, int[] temp, int left, int right) { ... }\n    // private static void merge(int[] arr, int[] temp, int left, int mid, int right) { ... }\n}', language: 'java', difficulty: 'hard', tags: ['java', 'sorting', 'recursion', 'divide and conquer'] },
      { id: getLevelId(3, 2), title: 'Cricket Quiz: Obscure Records', description: '10 Questions about rare or obscure cricket records and statistics.', challengeType: 'quiz_cricket', difficulty: 'hard', quizTopic: 'Obscure Cricket Records', quizItemCount: 10 },
      { id: getLevelId(3, 3), title: 'Math Quiz: Abstract Concepts', description: '10 Challenging problems on abstract mathematical concepts. Expressions might use LaTeX.', challengeType: 'quiz_math', difficulty: 'hard', quizTopic: 'Abstract Mathematics', quizItemCount: 10 },
      { id: getLevelId(3, 4), title: 'Physics Quiz: Theoretical Frontiers', description: '10 Delve into theoretical physics and unresolved questions. Expressions might use LaTeX.', challengeType: 'quiz_physics', difficulty: 'hard', quizTopic: 'Theoretical Physics Frontiers', quizItemCount: 10 },
      { id: getLevelId(3, 5), title: 'Java: LRU Cache Implementation', description: 'Implement an LRU (Least Recently Used) Cache with `get` and `put` operations. `class LRUCache { public LRUCache(int capacity) {} public int get(int key) {} public void put(int key, int value) {} }`\n\nExample:\nLRUCache lRUCache = new LRUCache(2);\nlRUCache.put(1, 1); // cache is {1=1}\nlRUCache.put(2, 2); // cache is {1=1, 2=2}\nlRUCache.get(1);    // return 1\nlRUCache.put(3, 3); // LRU key was 2, evicts key 2, cache is {1=1, 3=3}\nlRUCache.get(2);    // return -1 (not found)', challengeType: 'java_coding', starterCode: 'import java.util.LinkedHashMap;\nimport java.util.Map;\n\nclass LRUCache {\n    private int capacity;\n    private LinkedHashMap<Integer, Integer> cache;\n\n    public LRUCache(int capacity) {\n        this.capacity = capacity;\n        this.cache = new LinkedHashMap<Integer, Integer>(capacity, 0.75f, true) {\n            @Override\n            protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {\n                return size() > LRUCache.this.capacity;\n            }\n        };\n    }\n    \n    public int get(int key) {\n        return cache.getOrDefault(key, -1);\n    }\n    \n    public void put(int key, int value) {\n        cache.put(key, value);\n    }\n}\n\n/**\n * Your LRUCache object will be instantiated and called as such:\n * LRUCache obj = new LRUCache(capacity);\n * int param_1 = obj.get(key);\n * obj.put(key,value);\n */', language: 'java', difficulty: 'hard', tags: ['java', 'data structures', 'cache', 'design'] },
      { id: getLevelId(3, 6), title: 'Puzzle: The Hardest Logic Puzzle Ever Variant', description: 'A very difficult deduction puzzle.', challengeType: 'puzzle_riddle', difficulty: 'hard', puzzleType: 'logic_puzzle', topic: 'Deduction' },
      { id: getLevelId(3, 7), title: 'Java: Word Search in a Grid', description: 'Given a 2D grid of characters and a word, find if the word exists in the grid. Word can be horizontal or vertical. `public boolean exist(char[][] board, String word)` \n\nExample:\nboard = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"\nOutput: true', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public boolean exist(char[][] board, String word) {\n        // Your code here using backtracking/DFS\n        return false;\n    }\n}', language: 'java', difficulty: 'hard', tags: ['java', 'backtracking', 'dfs', 'matrix'] },
      { id: getLevelId(3, 8), title: 'Expert Cricket Analysis Quiz', description: '10 expert-level cricket analysis questions.', challengeType: 'quiz_cricket', difficulty: 'hard', quizTopic: 'Cricket Strategy and Analysis', quizItemCount: 10 },
      { id: getLevelId(3, 9), title: 'Number Theory Quiz', description: '10 hard number theory problems. LaTeX expected.', challengeType: 'quiz_math', difficulty: 'hard', quizTopic: 'Number Theory', quizItemCount: 10 },
      { id: getLevelId(3, 10), title: 'Quantum Mechanics Intro Quiz', description: '10 introductory (but still hard) quantum mechanics questions. LaTeX expected.', challengeType: 'quiz_physics', difficulty: 'hard', quizTopic: 'Quantum Mechanics', quizItemCount: 10 },
      { id: getLevelId(3, 11), title: 'Java: Median of Two Sorted Arrays', description: 'Given two sorted arrays `nums1` and `nums2` of size `m` and `n` respectively, return the median of the two sorted arrays. The overall run time complexity should be O(log (m+n)). `public double findMedianSortedArrays(int[] nums1, int[] nums2)`\n\nExample:\nnums1 = [1,3], nums2 = [2]\nOutput: 2.00000', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public double findMedianSortedArrays(int[] nums1, int[] nums2) {\n        // Your code here (this is a hard one!)\n        return 0.0;\n    }\n}', language: 'java', difficulty: 'hard', tags: ['java', 'arrays', 'binary search', 'divide and conquer', 'hard'] },
      { id: getLevelId(3, 12), title: 'Lateral Thinking Puzzle Set', description: 'A set of 3 tricky lateral thinking puzzles.', challengeType: 'puzzle_riddle', difficulty: 'hard', puzzleType: 'riddle', topic: 'Lateral Thinking' },
      { id: getLevelId(3, 13), title: 'Java: Regular Expression Matching', description: 'Given an input string `s` and a pattern `p`, implement regular expression matching with support for `.` and `*`. `.` Matches any single character. `*` Matches zero or more of the preceding element. `public boolean isMatch(String s, String p)`\n\nExample:\ns = "aab", p = "c*a*b"\nOutput: true', challengeType: 'java_coding', starterCode: 'public class Solution {\n    public boolean isMatch(String s, String p) {\n        // Your code here (Dynamic Programming or Recursion with Memoization)\n        return false;\n    }\n}', language: 'java', difficulty: 'hard', tags: ['java', 'regex', 'dynamic programming', 'hard'] },
      { id: getLevelId(3, 14), title: 'International Cricket Venues', description: '10 hard questions about famous international cricket venues.', challengeType: 'quiz_cricket', difficulty: 'hard', quizTopic: 'Cricket Venues', quizItemCount: 10 },
      { id: getLevelId(3, 15), title: 'Combinatorics & Probability Quiz', description: '10 hard combinatorics and probability problems. LaTeX expected.', challengeType: 'quiz_math', difficulty: 'hard', quizTopic: 'Combinatorics and Probability', quizItemCount: 10 },
    ]
  }
];

export const getTotalLevelsCount = () => codeGolfLevels.reduce((sum, set) => sum + set.levels.length, 0);
export const getTotalSetsCount = () => codeGolfLevels.length;


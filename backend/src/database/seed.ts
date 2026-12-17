import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool, query } from './connection';

// ============================================================
// Markdown Helper Template
// ============================================================
function makeDescription(
  statement: string,
  constraints: string[],
  inputFormat: string[],
  outputFormat: string,
  sample1: { input: string; output: string; explanation?: string },
  sample2: { input: string; output: string; explanation?: string }
): string {
  const constraintsMd = constraints.map(c => `- ${c}`).join('\n');
  const inputMd = inputFormat.map(i => `- ${i}`).join('\n');
  const sample1Exp = sample1.explanation ? `\n**Explanation:** ${sample1.explanation}` : '';
  const sample2Exp = sample2.explanation ? `\n**Explanation:** ${sample2.explanation}` : '';

  return `### Problem Statement
${statement}

### Constraints
${constraintsMd}

### Input Format
${inputMd}

### Output Format
- ${outputFormat}

### Sample 1
**Input:**
\`\`\`
${sample1.input}
\`\`\`
**Output:**
\`\`\`
${sample1.output}
\`\`\`${sample1Exp}

### Sample 2
**Input:**
\`\`\`
${sample2.input}
\`\`\`
**Output:**
\`\`\`
${sample2.output}
\`\`\`${sample2Exp}`;
}

// ============================================================
// 10 Fresh Questions: 3 EASY, 3 MEDIUM, 4 HARD
// ============================================================

const TITLES = [
  'Equilibrium Index of Array',
  'Rotate Array Right by K Steps',
  'Case-Insensitive Anagram Check',
  'Longest Substring Without Repeating Characters',
  'Merge Overlapping Intervals',
  'Next Greater Element',
  'Minimum Coin Change',
  'Longest Increasing Subsequence',
  'Number of Islands in Grid',
  'Search in Rotated Sorted Array',
];

const DIFFICULTIES: Array<'EASY' | 'MEDIUM' | 'HARD'> = [
  'EASY',
  'EASY',
  'EASY',
  'MEDIUM',
  'MEDIUM',
  'MEDIUM',
  'HARD',
  'HARD',
  'HARD',
  'HARD',
];

const POINTS = [10, 10, 10, 15, 15, 15, 20, 20, 20, 20];

const DESCRIPTIONS = [
  // Q1 (EASY)
  makeDescription(
    'Given an array of N integers, find the first 0-based index i such that the sum of elements strictly to the left of i equals the sum of elements strictly to the right of i. If no such index exists, print -1. Note that for index 0 the left sum is 0, and for index N-1 the right sum is 0.',
    ['1 <= N <= 1000', '-10000 <= arr[i] <= 10000'],
    ['First line contains integer N.', 'Second line contains N space-separated integers.'],
    'Print the first 0-based equilibrium index, or -1 if none exists.',
    { input: '6\n-7 1 5 2 -4 3', output: '3', explanation: 'Left of index 3: (-7)+1+5 = -1. Right of index 3: (-4)+3 = -1.' },
    { input: '4\n1 2 3 4', output: '-1', explanation: 'No index has equal left and right sums.' }
  ),
  // Q2 (EASY)
  makeDescription(
    'Given an array of N integers and a non-negative integer K, rotate the array to the right by K steps and print the resulting array elements separated by spaces.',
    ['1 <= N <= 1000', '0 <= K <= 100000', '-10000 <= arr[i] <= 10000'],
    ['First line contains two space-separated integers N and K.', 'Second line contains N space-separated integers.'],
    'Print the rotated array elements separated by single spaces.',
    { input: '5 2\n1 2 3 4 5', output: '4 5 1 2 3', explanation: 'Rotating right by 2 moves 4 and 5 to the front.' },
    { input: '4 7\n10 20 30 40', output: '20 30 40 10', explanation: '7 % 4 = 3 right rotations.' }
  ),
  // Q3 (EASY)
  makeDescription(
    'Given two strings A and B containing only uppercase and lowercase English letters, determine if they are case-insensitive anagrams of each other. Print YES if they contain the same characters with the same frequencies (ignoring case), otherwise print NO.',
    ['1 <= |A|, |B| <= 1000', 'Strings contain only English alphabets (A-Z, a-z).'],
    ['First line contains string A.', 'Second line contains string B.'],
    'Print YES if A and B are case-insensitive anagrams, otherwise print NO.',
    { input: 'Listen\nSilent', output: 'YES', explanation: 'Ignoring case, both have letters e, i, l, n, s, t.' },
    { input: 'Apple\nPebble', output: 'NO', explanation: 'Lengths and letter frequencies differ.' }
  ),
  // Q4 (MEDIUM)
  makeDescription(
    'Given a non-empty string S consisting of lowercase English letters, find and print the length of the longest contiguous substring that contains no repeating characters.',
    ['1 <= |S| <= 1000', 'S contains only lowercase English letters.'],
    ['A single line containing string S.'],
    'Print a single integer representing the maximum length of a substring with all unique characters.',
    { input: 'abcabcbb', output: '3', explanation: 'The longest substring without repeating characters is "abc" of length 3.' },
    { input: 'abba', output: '2', explanation: 'Longest unique substrings are "ab" and "ba", both of length 2.' }
  ),
  // Q5 (MEDIUM)
  makeDescription(
    'Given N closed intervals [start, end], merge all overlapping intervals and print the merged intervals sorted by start time. Two intervals [a, b] and [c, d] overlap if c <= b (when a <= c).',
    ['1 <= N <= 500', '-10000 <= start <= end <= 10000'],
    ['First line contains integer N.', 'Next N lines each contain two space-separated integers start and end.'],
    'First line: print M (number of merged intervals). Next M lines: print each merged start and end separated by a space.',
    { input: '4\n1 3\n2 6\n8 10\n15 18', output: '3\n1 6\n8 10\n15 18', explanation: '[1,3] and [2,6] merge into [1,6].' },
    { input: '3\n1 10\n2 5\n6 8', output: '1\n1 10', explanation: '[2,5] and [6,8] are completely inside [1,10].' }
  ),
  // Q6 (MEDIUM)
  makeDescription(
    'Given an array of N integers, for each element find the first strictly greater element to its right. If no greater element exists to the right, output -1 for that position.',
    ['1 <= N <= 1000', '-100000 <= arr[i] <= 100000'],
    ['First line contains integer N.', 'Second line contains N space-separated integers.'],
    'Print N space-separated integers representing the next greater element for each position.',
    { input: '4\n4 5 2 25', output: '5 25 25 -1', explanation: 'Next greater for 4 is 5; for 5 is 25; for 2 is 25; for 25 is -1.' },
    { input: '4\n13 7 6 12', output: '-1 12 12 -1', explanation: '7 and 6 both have 12 as their next greater element.' }
  ),
  // Q7 (HARD)
  makeDescription(
    'Given N distinct positive coin denominations and a target amount A, find the minimum number of coins required to make up exact amount A. You have an infinite supply of each coin. If amount A cannot be formed, print -1.',
    ['1 <= N <= 50', '1 <= coin[i] <= 1000', '0 <= A <= 5000'],
    ['First line contains two space-separated integers N and A.', 'Second line contains N space-separated coin denominations.'],
    'Print the minimum number of coins needed to form A, or -1 if impossible.',
    { input: '3 11\n1 2 5', output: '3', explanation: '11 = 5 + 5 + 1 (3 coins).' },
    { input: '3 6\n1 3 4', output: '2', explanation: '6 = 3 + 3 (2 coins; greedy 4+1+1 uses 3 coins).' }
  ),
  // Q8 (HARD)
  makeDescription(
    'Given an array of N integers, find and print the length of the Longest Strictly Increasing Subsequence (LIS). A subsequence is derived by deleting zero or more elements without changing the order of the remaining elements.',
    ['1 <= N <= 1000', '-100000 <= arr[i] <= 100000'],
    ['First line contains integer N.', 'Second line contains N space-separated integers.'],
    'Print a single integer representing the length of the longest strictly increasing subsequence.',
    { input: '8\n10 9 2 5 3 7 101 18', output: '4', explanation: 'One LIS is [2, 3, 7, 101], length 4.' },
    { input: '5\n7 7 7 7 7', output: '1', explanation: 'Elements must be strictly increasing, so max length is 1.' }
  ),
  // Q9 (HARD)
  makeDescription(
    'Given an R x C grid of integers where 1 represents land and 0 represents water, count and print the total number of islands. An island is formed by connecting adjacent lands horizontally or vertically (not diagonally).',
    ['1 <= R, C <= 100', 'Each cell is either 0 or 1.'],
    ['First line contains two space-separated integers R and C.', 'Next R lines each contain C space-separated integers (0 or 1).'],
    'Print a single integer representing the number of islands.',
    { input: '4 5\n1 1 0 0 0\n1 1 0 0 0\n0 0 1 0 0\n0 0 0 1 1', output: '3', explanation: 'There are 3 separate connected land components (diagonal cells do not connect).' },
    { input: '3 3\n1 0 1\n0 1 0\n1 0 1', output: '5', explanation: 'Only 4-directional adjacency counts, so all 5 land cells are separate.' }
  ),
  // Q10 (HARD)
  makeDescription(
    'Given a sorted array of N distinct integers that has been rotated at an unknown pivot, and a target integer T, find and print the 0-based index of T in the array. If T is not present, print -1.',
    ['1 <= N <= 10000', 'All elements are distinct', '-100000 <= arr[i], T <= 100000'],
    ['First line contains two space-separated integers N and T.', 'Second line contains N space-separated integers.'],
    'Print the 0-based index of T, or -1 if not found.',
    { input: '7 0\n4 5 6 7 0 1 2', output: '4', explanation: '0 is at index 4.' },
    { input: '2 1\n3 1', output: '1', explanation: '1 is at index 1.' }
  ),
];

const TEST_CASES = [
  // Q1: Equilibrium Index
  [
    { input: '6\n-7 1 5 2 -4 3', expected_output: '3', is_hidden: false },
    { input: '4\n1 2 3 4', expected_output: '-1', is_hidden: false },
    { input: '3\n2 -1 1', expected_output: '0', is_hidden: true },
    { input: '4\n1 -1 0 5', expected_output: '3', is_hidden: true },
  ],
  // Q2: Rotate Array Right
  [
    { input: '5 2\n1 2 3 4 5', expected_output: '4 5 1 2 3', is_hidden: false },
    { input: '4 7\n10 20 30 40', expected_output: '20 30 40 10', is_hidden: false },
    { input: '3 0\n7 8 9', expected_output: '7 8 9', is_hidden: true },
    { input: '1 5\n42', expected_output: '42', is_hidden: true },
  ],
  // Q3: Case-Insensitive Anagram
  [
    { input: 'Listen\nSilent', expected_output: 'YES', is_hidden: false },
    { input: 'Apple\nPebble', expected_output: 'NO', is_hidden: false },
    { input: 'Triangle\nIntegral', expected_output: 'YES', is_hidden: true },
    { input: 'aabb\nabab', expected_output: 'YES', is_hidden: true },
  ],
  // Q4: Longest Substring Without Repeating Characters
  [
    { input: 'abcabcbb', expected_output: '3', is_hidden: false },
    { input: 'abba', expected_output: '2', is_hidden: false },
    { input: 'bbbbb', expected_output: '1', is_hidden: true },
    { input: 'dvdf', expected_output: '3', is_hidden: true },
  ],
  // Q5: Merge Overlapping Intervals
  [
    { input: '4\n1 3\n2 6\n8 10\n15 18', expected_output: '3\n1 6\n8 10\n15 18', is_hidden: false },
    { input: '3\n1 10\n2 5\n6 8', expected_output: '1\n1 10', is_hidden: false },
    { input: '2\n1 4\n4 5', expected_output: '1\n1 5', is_hidden: true },
    { input: '3\n6 8\n1 3\n2 4', expected_output: '2\n1 4\n6 8', is_hidden: true },
  ],
  // Q6: Next Greater Element
  [
    { input: '4\n4 5 2 25', expected_output: '5 25 25 -1', is_hidden: false },
    { input: '4\n13 7 6 12', expected_output: '-1 12 12 -1', is_hidden: false },
    { input: '5\n5 4 3 2 1', expected_output: '-1 -1 -1 -1 -1', is_hidden: true },
    { input: '4\n2 2 2 3', expected_output: '3 3 3 -1', is_hidden: true },
  ],
  // Q7: Minimum Coin Change
  [
    { input: '3 11\n1 2 5', expected_output: '3', is_hidden: false },
    { input: '3 6\n1 3 4', expected_output: '2', is_hidden: false },
    { input: '2 3\n2 4', expected_output: '-1', is_hidden: true },
    { input: '2 0\n1 5', expected_output: '0', is_hidden: true },
  ],
  // Q8: Longest Increasing Subsequence
  [
    { input: '8\n10 9 2 5 3 7 101 18', expected_output: '4', is_hidden: false },
    { input: '5\n7 7 7 7 7', expected_output: '1', is_hidden: false },
    { input: '5\n-5 -2 -3 0 1', expected_output: '4', is_hidden: true },
    { input: '6\n5 4 3 2 1 6', expected_output: '2', is_hidden: true },
  ],
  // Q9: Number of Islands
  [
    { input: '4 5\n1 1 0 0 0\n1 1 0 0 0\n0 0 1 0 0\n0 0 0 1 1', expected_output: '3', is_hidden: false },
    { input: '3 3\n1 0 1\n0 1 0\n1 0 1', expected_output: '5', is_hidden: false },
    { input: '2 2\n0 0\n0 0', expected_output: '0', is_hidden: true },
    { input: '3 3\n1 1 1\n0 1 0\n1 1 1', expected_output: '1', is_hidden: true },
  ],
  // Q10: Search in Rotated Sorted Array
  [
    { input: '7 0\n4 5 6 7 0 1 2', expected_output: '4', is_hidden: false },
    { input: '2 1\n3 1', expected_output: '1', is_hidden: false },
    { input: '7 3\n4 5 6 7 0 1 2', expected_output: '-1', is_hidden: true },
    { input: '5 5\n3 4 5 1 2', expected_output: '2', is_hidden: true },
  ],
];

// ============================================================
// C Starter Codes (NO COMMENTS, 2-3 BUGS EACH)
// ============================================================
const C_STARTER_CODES = [
  // Q1: Equilibrium Index
  `#include <stdio.h>

int equilibriumIndex(int arr[], int n) {
    int total = 0;
    for (int i = 1; i < n; i++) {
        total += arr[i];
    }
    int leftSum = 0;
    for (int i = 0; i < n; i++) {
        leftSum += arr[i];
        int rightSum = total - leftSum;
        if (leftSum == rightSum) {
            return i;
        }
    }
    return -1;
}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int arr[1005];
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }
    printf("%d\\n", equilibriumIndex(arr, n));
    return 0;
}`,

  // Q2: Rotate Array Right
  `#include <stdio.h>

void reverse(int arr[], int l, int r) {
    while (l < r) {
        int tmp = arr[l];
        arr[l] = arr[r];
        arr[r] = tmp;
        l++;
        r--;
    }
}

void rotateRight(int arr[], int n, int k) {
    reverse(arr, 0, k - 1);
    reverse(arr, k, n - 1);
    reverse(arr, 0, n - 1);
}

int main() {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int arr[1005];
    for (int i = 0; i < n; i++) {
        scanf("%d", &arr[i]);
    }
    rotateRight(arr, n, k);
    for (int i = 0; i < n; i++) {
        if (i > 0) printf(" ");
        printf("%d", arr[i]);
    }
    printf("\\n");
    return 0;
}`,

  // Q3: Case-Insensitive Anagram
  `#include <stdio.h>
#include <string.h>

int areAnagrams(char a[], char b[]) {
    int lenA = strlen(a);
    int lenB = strlen(b);
    if (lenA != lenB) return 0;
    int freq[26] = {0};
    for (int i = 0; i < lenA; i++) {
        freq[a[i] - 'a']++;
        freq[b[i] - 'a']--;
    }
    for (int i = 0; i < 26; i++) {
        if (freq[i] > 0) return 0;
    }
    return 1;
}

int main() {
    char a[1005], b[1005];
    if (scanf("%s", a) != 1) return 0;
    if (scanf("%s", b) != 1) return 0;
    if (areAnagrams(a, b)) {
        printf("YES\\n");
    } else {
        printf("NO\\n");
    }
    return 0;
}`,

  // Q4: Longest Substring Without Repeating Characters
  `#include <stdio.h>
#include <string.h>

int longestUnique(char s[]) {
    int last[256];
    for (int i = 0; i < 256; i++) last[i] = -1;
    int left = 0, best = 0;
    int n = strlen(s);
    for (int right = 0; right < n; right++) {
        unsigned char c = (unsigned char)s[right];
        if (last[c] >= left) {
            left = last[c];
        }
        last[c] = right;
        int len = right - left;
        if (len > best) best = len;
    }
    return best;
}

int main() {
    char s[1005];
    if (scanf("%s", s) != 1) return 0;
    printf("%d\\n", longestUnique(s));
    return 0;
}`,

  // Q5: Merge Overlapping Intervals
  `#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int start;
    int end;
} Interval;

int cmpInterval(const void *a, const void *b) {
    Interval *ia = (Interval *)a;
    Interval *ib = (Interval *)b;
    if (ia->end != ib->end) return ia->end - ib->end;
    return ia->start - ib->start;
}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Interval arr[505];
    for (int i = 0; i < n; i++) {
        scanf("%d %d", &arr[i].start, &arr[i].end);
    }
    qsort(arr, n, sizeof(Interval), cmpInterval);
    Interval res[505];
    int m = 0;
    res[m++] = arr[0];
    for (int i = 1; i < n; i++) {
        if (arr[i].start < res[m - 1].end) {
            res[m - 1].end = arr[i].end;
        } else {
            res[m++] = arr[i];
        }
    }
    printf("%d\\n", m);
    for (int i = 0; i < m; i++) {
        printf("%d %d\\n", res[i].start, res[i].end);
    }
    return 0;
}`,

  // Q6: Next Greater Element
  `#include <stdio.h>

void nextGreater(int arr[], int n, int res[]) {
    int stack[1005];
    int top = -1;
    for (int i = 0; i < n; i++) res[i] = 0;
    for (int i = 0; i < n; i++) {
        while (top >= 0 && arr[stack[top]] <= arr[i]) {
            res[stack[top]] = arr[i];
            top--;
        }
        stack[++top] = i;
    }
}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int arr[1005], res[1005];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    nextGreater(arr, n, res);
    for (int i = 0; i < n; i++) {
        if (i > 0) printf(" ");
        printf("%d", res[i]);
    }
    printf("\\n");
    return 0;
}`,

  // Q7: Minimum Coin Change
  `#include <stdio.h>

int minCoins(int coins[], int n, int amount) {
    int dp[5005];
    for (int i = 0; i <= amount; i++) dp[i] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int i = 0; i < n; i++) {
            if (coins[i] <= a) {
                int cand = dp[a - coins[i]] + 1;
                if (cand < dp[a]) dp[a] = cand;
            }
        }
    }
    return dp[amount];
}

int main() {
    int n, amount;
    if (scanf("%d %d", &n, &amount) != 2) return 0;
    int coins[55];
    for (int i = 0; i < n; i++) scanf("%d", &coins[i]);
    printf("%d\\n", minCoins(coins, n, amount));
    return 0;
}`,

  // Q8: Longest Increasing Subsequence
  `#include <stdio.h>

int lisLength(int arr[], int n) {
    int dp[1005];
    for (int i = 0; i < n; i++) dp[i] = 0;
    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (arr[j] <= arr[i] && dp[j] + 1 > dp[i]) {
                dp[i] = dp[j] + 1;
            }
        }
    }
    return dp[n - 1];
}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int arr[1005];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    printf("%d\\n", lisLength(arr, n));
    return 0;
}`,

  // Q9: Number of Islands
  `#include <stdio.h>

int grid[105][105];
int R, C;

void dfs(int r, int c) {
    if (r < 0 || r >= R || c < 0 || c >= C || grid[r][c] == 0) return;
    grid[r][c] = 0;
    dfs(r + 1, c);
    dfs(r - 1, c);
    dfs(r, c + 1);
    dfs(r, c - 1);
    dfs(r + 1, c + 1);
    dfs(r - 1, c - 1);
}

int countIslands() {
    int count = 0;
    for (int r = 0; r < R; r++) {
        for (int c = 0; c < C; c++) {
            if (grid[r][c] == 1) {
                dfs(r, c);
            }
        }
    }
    return count;
}

int main() {
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) {
        for (int c = 0; c < C; c++) {
            scanf("%d", &grid[r][c]);
        }
    }
    printf("%d\\n", countIslands());
    return 0;
}`,

  // Q10: Search in Rotated Sorted Array
  `#include <stdio.h>

int searchRotated(int arr[], int n, int target) {
    int left = 0, right = n - 1;
    while (left < right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[left] < arr[mid]) {
            if (arr[left] <= target && target < arr[mid]) {
                right = mid - 1;
            } else {
                left = mid + 1;
            }
        } else {
            if (arr[mid] < target && target < arr[right]) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
    }
    return -1;
}

int main() {
    int n, target;
    if (scanf("%d %d", &n, &target) != 2) return 0;
    int arr[10005];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    printf("%d\\n", searchRotated(arr, n, target));
    return 0;
}`,
];

// ============================================================
// Java Starter Codes (NO COMMENTS, 2-3 BUGS EACH)
// ============================================================
const JAVA_STARTER_CODES = [
  // Q1: Equilibrium Index
  `import java.util.*;

public class Main {
    public static int equilibriumIndex(int[] arr) {
        int total = 0;
        for (int i = 1; i < arr.length; i++) {
            total += arr[i];
        }
        int leftSum = 0;
        for (int i = 0; i < arr.length; i++) {
            leftSum += arr[i];
            int rightSum = total - leftSum;
            if (leftSum == rightSum) {
                return i;
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        System.out.println(equilibriumIndex(arr));
    }
}`,

  // Q2: Rotate Array Right
  `import java.util.*;

public class Main {
    static void reverse(int[] arr, int l, int r) {
        while (l < r) {
            int tmp = arr[l];
            arr[l] = arr[r];
            arr[r] = tmp;
            l++;
            r--;
        }
    }

    public static void rotateRight(int[] arr, int k) {
        int n = arr.length;
        reverse(arr, 0, k - 1);
        reverse(arr, k, n - 1);
        reverse(arr, 0, n - 1);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int k = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        rotateRight(arr, k);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(" ");
            sb.append(arr[i]);
        }
        System.out.println(sb.toString());
    }
}`,

  // Q3: Case-Insensitive Anagram
  `import java.util.*;

public class Main {
    public static boolean areAnagrams(String a, String b) {
        if (a.length() != b.length()) return false;
        int[] freq = new int[26];
        for (int i = 0; i < a.length(); i++) {
            freq[a.charAt(i) - 'a']++;
            freq[b.charAt(i) - 'a']--;
        }
        for (int count : freq) {
            if (count > 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        String a = sc.next();
        String b = sc.next();
        System.out.println(areAnagrams(a, b) ? "YES" : "NO");
    }
}`,

  // Q4: Longest Substring Without Repeating Characters
  `import java.util.*;

public class Main {
    public static int longestUnique(String s) {
        int[] last = new int[256];
        Arrays.fill(last, -1);
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (last[c] >= left) {
                left = last[c];
            }
            last[c] = right;
            best = Math.max(best, right - left);
        }
        return best;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        String s = sc.next();
        System.out.println(longestUnique(s));
    }
}`,

  // Q5: Merge Overlapping Intervals
  `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[][] intervals = new int[n][2];
        for (int i = 0; i < n; i++) {
            intervals[i][0] = sc.nextInt();
            intervals[i][1] = sc.nextInt();
        }
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));
        List<int[]> merged = new ArrayList<>();
        merged.add(intervals[0]);
        for (int i = 1; i < n; i++) {
            int[] prev = merged.get(merged.size() - 1);
            if (intervals[i][0] < prev[1]) {
                prev[1] = intervals[i][1];
            } else {
                merged.add(intervals[i]);
            }
        }
        System.out.println(merged.size());
        for (int[] iv : merged) {
            System.out.println(iv[0] + " " + iv[1]);
        }
    }
}`,

  // Q6: Next Greater Element
  `import java.util.*;

public class Main {
    public static int[] nextGreater(int[] arr) {
        int n = arr.length;
        int[] res = new int[n];
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!stack.isEmpty() && arr[stack.peek()] <= arr[i]) {
                res[stack.pop()] = arr[i];
            }
            stack.push(i);
        }
        return res;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        int[] res = nextGreater(arr);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(" ");
            sb.append(res[i]);
        }
        System.out.println(sb.toString());
    }
}`,

  // Q7: Minimum Coin Change
  `import java.util.*;

public class Main {
    public static int minCoins(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (c <= a) {
                    dp[a] = Math.min(dp[a], dp[a - c] + 1);
                }
            }
        }
        return dp[amount];
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int amount = sc.nextInt();
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();
        System.out.println(minCoins(coins, amount));
    }
}`,

  // Q8: Longest Increasing Subsequence
  `import java.util.*;

public class Main {
    public static int lisLength(int[] arr) {
        int n = arr.length;
        int[] dp = new int[n];
        for (int i = 1; i < n; i++) {
            for (int j = 0; j < i; j++) {
                if (arr[j] <= arr[i]) {
                    dp[i] = Math.max(dp[i], dp[j] + 1);
                }
            }
        }
        return dp[n - 1];
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        System.out.println(lisLength(arr));
    }
}`,

  // Q9: Number of Islands
  `import java.util.*;

public class Main {
    static void dfs(int[][] grid, int r, int c) {
        int R = grid.length, C = grid[0].length;
        if (r < 0 || r >= R || c < 0 || c >= C || grid[r][c] == 0) return;
        grid[r][c] = 0;
        dfs(grid, r + 1, c);
        dfs(grid, r - 1, c);
        dfs(grid, r, c + 1);
        dfs(grid, r, c - 1);
        dfs(grid, r + 1, c + 1);
        dfs(grid, r - 1, c - 1);
    }

    public static int countIslands(int[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == 1) {
                    dfs(grid, r, c);
                }
            }
        }
        return count;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int R = sc.nextInt(), C = sc.nextInt();
        int[][] grid = new int[R][C];
        for (int r = 0; r < R; r++) {
            for (int c = 0; c < C; c++) {
                grid[r][c] = sc.nextInt();
            }
        }
        System.out.println(countIslands(grid));
    }
}`,

  // Q10: Search in Rotated Sorted Array
  `import java.util.*;

public class Main {
    public static int searchRotated(int[] arr, int target) {
        int left = 0, right = arr.length - 1;
        while (left < right) {
            int mid = left + (right - left) / 2;
            if (arr[mid] == target) return mid;
            if (arr[left] < arr[mid]) {
                if (arr[left] <= target && target < arr[mid]) {
                    right = mid - 1;
                } else {
                    left = mid + 1;
                }
            } else {
                if (arr[mid] < target && target < arr[right]) {
                    left = mid + 1;
                } else {
                    right = mid - 1;
                }
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int target = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        System.out.println(searchRotated(arr, target));
    }
}`,
];

// ============================================================
// Python Starter Codes (NO COMMENTS, 2-3 BUGS EACH)
// ============================================================
const PYTHON_STARTER_CODES = [
  // Q1: Equilibrium Index
  `def equilibrium_index(arr):
    total = sum(arr[1:])
    left_sum = 0
    for i in range(len(arr)):
        left_sum += arr[i]
        right_sum = total - left_sum
        if left_sum == right_sum:
            return i
    return -1

n = int(input())
arr = list(map(int, input().split()))
print(equilibrium_index(arr))`,

  // Q2: Rotate Array Right
  `def rotate_right(arr, k):
    n = len(arr)
    return arr[k:] + arr[:k]

n, k = map(int, input().split())
arr = list(map(int, input().split()))
print(" ".join(map(str, rotate_right(arr, k))))`,

  // Q3: Case-Insensitive Anagram
  `def are_anagrams(a, b):
    if len(a) != len(b):
        return False
    freq = {}
    for ch in a:
        freq[ch] = freq.get(ch, 0) + 1
    for ch in b:
        freq[ch] = freq.get(ch, 0) - 1
    for v in freq.values():
        if v > 0:
            return False
    return True

a = input().strip()
b = input().strip()
print("YES" if are_anagrams(a, b) else "NO")`,

  // Q4: Longest Substring Without Repeating Characters
  `def longest_unique(s):
    last = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch]
        last[ch] = right
        best = max(best, right - left)
    return best

s = input().strip()
print(longest_unique(s))`,

  // Q5: Merge Overlapping Intervals
  `def merge_intervals(intervals):
    intervals.sort(key=lambda x: x[1])
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if start < merged[-1][1]:
            merged[-1][1] = end
        else:
            merged.append([start, end])
    return merged

n = int(input())
intervals = [list(map(int, input().split())) for _ in range(n)]
res = merge_intervals(intervals)
print(len(res))
for s, e in res:
    print(s, e)`,

  // Q6: Next Greater Element
  `def next_greater(arr):
    n = len(arr)
    res = [0] * n
    stack = []
    for i in range(n):
        while stack and arr[stack[-1]] <= arr[i]:
            res[stack.pop()] = arr[i]
        stack.append(i)
    return res

n = int(input())
arr = list(map(int, input().split()))
print(" ".join(map(str, next_greater(arr))))`,

  // Q7: Minimum Coin Change
  `def min_coins(coins, amount):
    dp = [0] * (amount + 1)
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount]

n, amount = map(int, input().split())
coins = list(map(int, input().split()))
print(min_coins(coins, amount))`,

  // Q8: Longest Increasing Subsequence
  `def lis_length(arr):
    n = len(arr)
    dp = [0] * n
    for i in range(1, n):
        for j in range(i):
            if arr[j] <= arr[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return dp[-1]

n = int(input())
arr = list(map(int, input().split()))
print(lis_length(arr))`,

  // Q9: Number of Islands
  `def count_islands(grid):
    R, C = len(grid), len(grid[0])

    def dfs(r, c):
        if r < 0 or r >= R or c < 0 or c >= C or grid[r][c] == 0:
            return
        grid[r][c] = 0
        dfs(r + 1, c)
        dfs(r - 1, c)
        dfs(r, c + 1)
        dfs(r, c - 1)
        dfs(r + 1, c + 1)
        dfs(r - 1, c - 1)

    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == 1:
                dfs(r, c)
    return count

R, C = map(int, input().split())
grid = [list(map(int, input().split())) for _ in range(R)]
print(count_islands(grid))`,

  // Q10: Search in Rotated Sorted Array
  `def search_rotated(arr, target):
    left, right = 0, len(arr) - 1
    while left < right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        if arr[left] < arr[mid]:
            if arr[left] <= target < arr[mid]:
                right = mid - 1
            else:
                left = mid + 1
        else:
            if arr[mid] < target < arr[right]:
                left = mid + 1
            else:
                right = mid - 1
    return -1

n, target = map(int, input().split())
arr = list(map(int, input().split()))
print(search_rotated(arr, target))`,
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log('Seeding 10 questions per language (3 EASY, 3 MEDIUM, 4 HARD = 30 total questions)...');
    await client.query('BEGIN');

    // ---- Admin User ----
    const adminHash = await bcrypt.hash('admin@hitech', 12);
    await client.query(`
      INSERT INTO admins (username, password_hash)
      VALUES ($1, $2)
      ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash
    `, ['admin', adminHash]);
    console.log('  [OK] Admin user');

    // ---- Contestants ----
    const contestants = [
      { reg: '720824108119', name: 'Demo Student 1', dept: 'Artificial Intelligence and Data Science' },
      { reg: '720824108120', name: 'Demo Student 2', dept: 'Artificial Intelligence and Data Science' },
      { reg: '720824108121', name: 'Demo Student 3', dept: 'Artificial Intelligence and Data Science' },
    ];

    for (const c of contestants) {
      const hash = await bcrypt.hash(`${c.reg}@hitech`, 12);
      await client.query(`
        INSERT INTO contestants (registration_number, name, department, password_hash)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (registration_number) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
      `, [c.reg, c.name, c.dept, hash]);
    }
    console.log('  [OK] 3 demo contestants (passwords: <regno>@hitech)');

    // ---- Contest ----
    const contestResult = await client.query(`
      INSERT INTO contests (title, description, duration_minutes, max_violations, is_active, show_score_to_contestant)
      VALUES ($1, $2, $3, $4, $5, false)
      ON CONFLICT DO NOTHING
      RETURNING id
    `, [
      'Debugging Contest',
      'Department of Artificial Intelligence and Data Science — Hindusthan Institute of Technology',
      60,
      3,
      true,
    ]);
    await client.query('UPDATE contests SET show_score_to_contestant = false');

    let contestId: string;
    if (contestResult.rows.length === 0) {
      const existing = await client.query('SELECT id FROM contests WHERE title = $1', ['Debugging Contest']);
      contestId = existing.rows[0].id;
    } else {
      contestId = contestResult.rows[0].id;
    }
    console.log(`  [OK] Contest id=${contestId}`);

    // Clear old test attempts and answers to provide a clean state for the 10 questions
    await client.query('DELETE FROM violations');
    await client.query('DELETE FROM contest_events');
    await client.query('DELETE FROM evaluation_runs');
    await client.query('DELETE FROM answers');
    await client.query('DELETE FROM attempts');
    console.log('  [OK] Cleaned previous test attempts and answers');

    // Insert questions for each language
    const languages = [
      { lang: 'C', codes: C_STARTER_CODES },
      { lang: 'JAVA', codes: JAVA_STARTER_CODES },
      { lang: 'PYTHON', codes: PYTHON_STARTER_CODES },
    ];

    for (const { lang, codes } of languages) {
      for (let idx = 0; idx < 10; idx++) {
        const qNum = idx + 1;
        const title = TITLES[idx];
        const description = DESCRIPTIONS[idx];
        const starterCode = codes[idx];
        const difficulty = DIFFICULTIES[idx];
        const points = POINTS[idx];
        const testCases = TEST_CASES[idx];

        // Upsert question
        const qResult = await client.query(`
          INSERT INTO questions (contest_id, question_number, language, title, description, starter_code, difficulty, points)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          ON CONFLICT (contest_id, question_number, language) DO UPDATE
          SET title = EXCLUDED.title,
              description = EXCLUDED.description,
              starter_code = EXCLUDED.starter_code,
              difficulty = EXCLUDED.difficulty,
              points = EXCLUDED.points
          RETURNING id
        `, [contestId, qNum, lang, title, description, starterCode, difficulty, points]);

        const questionId = qResult.rows[0].id;

        // Delete existing test cases and re-insert
        await client.query('DELETE FROM test_cases WHERE question_id = $1', [questionId]);
        for (const tc of testCases) {
          await client.query(`
            INSERT INTO test_cases (question_id, input_data, expected_output, is_hidden)
            VALUES ($1, $2, $3, $4)
          `, [questionId, tc.input, tc.expected_output, tc.is_hidden]);
        }
      }
      console.log(`  [OK] ${lang} questions (10 questions: 3 EASY, 3 MEDIUM, 4 HARD; ${TEST_CASES.reduce((s, tc) => s + tc.length, 0)} test cases)`);
    }

    await client.query('COMMIT');
    console.log('Seed complete with 10 fresh questions (3 EASY, 3 MEDIUM, 4 HARD) per language.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();

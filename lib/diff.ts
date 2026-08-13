import type { DiffToken, FailureDiff } from "@/lib/types";

function tokenize(value: string): string[] {
  return value.match(/[A-Za-z0-9-]+|[^\sA-Za-z0-9-]+/g) ?? [];
}

function comparable(token: string): string {
  return token.toLowerCase();
}

export function buildFailureDiff(expected: string, actual: string): FailureDiff {
  const expectedTokens = tokenize(expected);
  const actualTokens = tokenize(actual);
  const table = Array.from({ length: expectedTokens.length + 1 }, () =>
    Array.from({ length: actualTokens.length + 1 }, () => 0)
  );

  for (let left = expectedTokens.length - 1; left >= 0; left -= 1) {
    for (let right = actualTokens.length - 1; right >= 0; right -= 1) {
      table[left][right] =
        comparable(expectedTokens[left]) === comparable(actualTokens[right])
          ? table[left + 1][right + 1] + 1
          : Math.max(table[left + 1][right], table[left][right + 1]);
    }
  }

  const expectedDiff: DiffToken[] = [];
  const actualDiff: DiffToken[] = [];
  let left = 0;
  let right = 0;

  while (left < expectedTokens.length || right < actualTokens.length) {
    if (
      left < expectedTokens.length &&
      right < actualTokens.length &&
      comparable(expectedTokens[left]) === comparable(actualTokens[right])
    ) {
      expectedDiff.push({ value: expectedTokens[left], status: "match" });
      actualDiff.push({ value: actualTokens[right], status: "match" });
      left += 1;
      right += 1;
    } else if (
      right >= actualTokens.length ||
      (left < expectedTokens.length && table[left + 1][right] >= table[left][right + 1])
    ) {
      expectedDiff.push({ value: expectedTokens[left], status: "missing" });
      left += 1;
    } else {
      actualDiff.push({ value: actualTokens[right], status: "extra" });
      right += 1;
    }
  }

  return {
    expected: expectedDiff,
    actual: actualDiff
  };
}

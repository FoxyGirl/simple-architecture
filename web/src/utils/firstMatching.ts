/**
 * Picks the value produced by the first branch whose condition is `true`, or
 * `null` when no branch matches — the flat, lazy alternative to a nested
 * ternary:
 *
 * ```ts
 * firstMatching([
 *   [isError, () => 'Try again'],
 *   [isLoading, () => 'Loading'],
 * ]);
 * ```
 */
export const firstMatching = <T>(
  branches: ReadonlyArray<readonly [condition: boolean, value: () => T]>,
): T | null => {
  for (const [condition, getValue] of branches) {
    if (condition) {
      return getValue();
    }
  }

  return null;
};

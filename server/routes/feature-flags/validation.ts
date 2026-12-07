// Recorded decisions: the accepted request bodies are validated by identity
// (the favorites show-snapshot pattern) — POST takes a non-empty string
// `name` and a boolean `value`; PATCH takes the boolean `value` alone.

/** Whether the body is a valid POST add payload. */
export const isFlagBody = (
  body: unknown,
): body is { name: string; value: boolean } => {
  if (typeof body !== 'object' || body === null) return false;

  const candidate = body as { name?: unknown; value?: unknown };

  return (
    typeof candidate.name === 'string' &&
    candidate.name !== '' &&
    typeof candidate.value === 'boolean'
  );
};

/** Whether the body is a valid PATCH payload. */
export const isValueBody = (body: unknown): body is { value: boolean } => {
  if (typeof body !== 'object' || body === null) return false;

  return typeof (body as { value?: unknown }).value === 'boolean';
};

/** Finds the option matching an untrusted value, such as a URL search param. */
export function findOption<T extends string>(
  value: string | null | undefined,
  options: readonly T[],
): T | undefined {
  return options.find((option) => option === value);
}

/** Narrows an untrusted value to one of the allowed options, or the fallback. */
export function parseOption<T extends string>(
  value: string | null | undefined,
  options: readonly T[],
  fallback: T,
): T {
  return findOption(value, options) ?? fallback;
}

/**
 * Returns `values` unchanged, but fails to compile unless it includes every member of `T`, naming the
 * missing ones. For lists that mirror an enum in the generated API types, so that regenerating the
 * types flags a value the list lacks.
 */
export const listingAll =
  <T>() =>
  <const V extends T>(
    values: readonly V[] & ([Exclude<T, V>] extends [never] ? unknown : { missing: Exclude<T, V> }),
  ): readonly V[] =>
    values;

// The shape rule the fake forge's contract tests share (task-135, D8): a value the fake gives is
// compared with recorded ones by its keys and types, never by its values.

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type JsonObject = { [key: string]: Json };

function kind(value: Json): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

/**
 * Where `actual`'s shape differs from the recorded values `recorded` (the values one key holds in
 * each recording, or the elements of a recorded array), compared recursively: a recorded null
 * matches any type only where another recorded value has the value; an array by its elements'
 * shape; an object with every recorded key, and no other one when `exact`.
 */
export function shapeErrors(actual: Json, recorded: Json[], path: string,
  exact: boolean): string[] {
  const values = recorded.filter((value) => value !== null);
  if (actual === null) {
    return recorded.some((value) => value === null) ? [] : [`${path}: null, recorded non-null`];
  }
  const first = values[0];
  if (first === undefined) return [`${path}: ${kind(actual)}, recorded only as null`];
  if (kind(actual) !== kind(first)) return [`${path}: ${kind(actual)}, recorded ${kind(first)}`];
  if (Array.isArray(actual)) {
    const elements = values.flatMap((value) => value as Json[]);
    if (elements.length === 0 && actual.length > 0) {
      return [`${path}: elements, recorded only empty`];
    }
    return actual.flatMap((element, index) =>
      shapeErrors(element, elements, `${path}[${index}]`, exact));
  }
  if (typeof actual !== 'object') return [];
  const objects = values as JsonObject[];
  const keys = [...new Set(objects.flatMap((value) => Object.keys(value)))].sort();
  const errors: string[] = [];
  for (const key of keys) {
    const value = actual[key];
    if (value === undefined) {
      errors.push(`${path}.${key}: missing`);
      continue;
    }
    const recordedValues = objects.map((object) => object[key])
      .filter((entry): entry is Json => entry !== undefined);
    errors.push(...shapeErrors(value, recordedValues, `${path}.${key}`, exact));
  }
  if (exact) {
    for (const key of Object.keys(actual)) {
      if (!keys.includes(key)) errors.push(`${path}.${key}: not recorded`);
    }
  }
  return errors;
}

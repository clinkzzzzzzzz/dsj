import { fail } from "./diagnostics.js";
import { checkDecimal } from "./model.js";

// Native parsing checks the grammar. Also examine the spelling of valid JSON:
// parsing alone collapses duplicate members and can round values such as 1e-400 to zero.
export function decodeJson(text: string, file: string): unknown {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    fail("JSON", file, `Invalid JSON. ${(error as Error).message}`);
  }

  const objects: Set<string>[] = [];
  const tokens = /"(?:\\.|[^"\\])*"(\s*:)?|[{}]|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
  for (const match of text.matchAll(tokens)) {
    const token = match[0];
    if (token === "{") objects.push(new Set());
    else if (token === "}") objects.pop();
    else if (match[1]) {
      const key: string = JSON.parse(token.slice(0, -1));
      const keys = objects.at(-1)!;
      if (keys.has(key))
        fail("DUPLICATE_KEY", file, `Duplicate '${key}' at offset ${match.index}.`);
      keys.add(key);
    } else if (!token.startsWith('"')) {
      checkDecimal(token, `${file} at offset ${match.index}`);
    }
  }
  return value;
}

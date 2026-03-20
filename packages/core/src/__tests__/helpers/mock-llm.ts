import { vi } from "vitest";

/**
 * Creates a mock LLM function that returns predefined responses.
 * Call this in a test file with vi.mock to replace the real llm module.
 */
export function createMockLlm(responses: Record<string, string>) {
  return vi.fn(async (prompt: string) => {
    // Match by checking if any response key is a substring of the prompt
    for (const [key, value] of Object.entries(responses)) {
      if (prompt.includes(key)) return value;
    }
    return '{"claims": []}'; // default empty response
  });
}

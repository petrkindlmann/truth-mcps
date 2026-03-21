import Anthropic from "@anthropic-ai/sdk";
import { cleanJsonResponse, detectImageMediaType, type ImageMediaType } from "./utils.js";
import { getLlmConcurrency } from "./config.js";
import { logger } from "./logger.js";

const provider = process.env.TRUTH_LLM_PROVIDER ?? "anthropic";
const model =
  process.env.TRUTH_LLM_MODEL ??
  (provider === "openai" ? "gpt-4o" : "claude-sonnet-4-20250514");

const MAX_RETRIES = 2;
const LLM_TIMEOUT_MS = 60_000;

// ── Concurrency semaphore ───────────────────────────────────────────

let activeCalls = 0;
const waitQueue: (() => void)[] = [];

async function acquireLlmSlot(): Promise<void> {
  const maxConcurrency = getLlmConcurrency();
  if (activeCalls < maxConcurrency) {
    activeCalls++;
    return;
  }
  return new Promise<void>((resolve) => {
    waitQueue.push(() => {
      activeCalls++;
      resolve();
    });
  });
}

function releaseLlmSlot(): void {
  activeCalls--;
  const next = waitQueue.shift();
  if (next) next();
}

// ── Anthropic client ────────────────────────────────────────────────

let anthropicClient: Anthropic | null = null;

function getAnthropicClient(): Anthropic {
  if (!anthropicClient) {
    anthropicClient = new Anthropic();
  }
  return anthropicClient;
}

// ── OpenAI client (dynamically loaded) ──────────────────────────────

let openaiClient: any = null;

async function getOpenAIClient(): Promise<any> {
  if (!openaiClient) {
    // Dynamic import — openai is optional, not in package.json
    // Use indirect variable to avoid compile-time module resolution
    const moduleName = "openai";
    const openaiModule = await import(
      /* webpackIgnore: true */ moduleName
    );
    const OpenAI = openaiModule.default ?? openaiModule;
    openaiClient = new OpenAI();
  }
  return openaiClient;
}

// ── Public API ──────────────────────────────────────────────────────

export interface LlmOptions {
  json?: boolean;
  system?: string;
}

export async function llm(
  prompt: string,
  options?: LlmOptions,
): Promise<string> {
  await acquireLlmSlot();
  try {
    if (provider === "anthropic") {
      return await llmAnthropic(prompt, options);
    }

    if (provider === "openai") {
      return await llmOpenAI(prompt, options);
    }

    throw new Error(`Unsupported LLM provider: ${provider}`);
  } finally {
    releaseLlmSlot();
  }
}

export async function llmVision(
  prompt: string,
  images: Buffer[],
): Promise<string> {
  await acquireLlmSlot();
  try {
    if (provider === "anthropic") {
      return await llmVisionAnthropic(prompt, images);
    }

    if (provider === "openai") {
      return await llmVisionOpenAI(prompt, images);
    }

    throw new Error(`Unsupported LLM provider: ${provider}`);
  } finally {
    releaseLlmSlot();
  }
}

// ── Anthropic implementations ───────────────────────────────────────

async function llmAnthropic(
  prompt: string,
  options?: LlmOptions,
): Promise<string> {
  const client = getAnthropicClient();
  let lastError: Error | null = null;
  const attempts = options?.json ? MAX_RETRIES + 1 : 1;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const currentPrompt =
      attempt === 0
        ? prompt
        : `${prompt}\n\nIMPORTANT: Your previous response was not valid JSON. Respond with ONLY a valid JSON object, no other text.`;

    const response = await client.messages.create(
      {
        model,
        max_tokens: 4096,
        ...(options?.system ? { system: options.system } : {}),
        messages: [{ role: "user", content: currentPrompt }],
      },
      { signal: AbortSignal.timeout(LLM_TIMEOUT_MS) },
    );

    const block = response.content[0];
    if (block.type !== "text") {
      throw new Error(`Unexpected response type: ${block.type}`);
    }

    if (!options?.json) {
      return block.text;
    }

    // Validate JSON before returning
    try {
      JSON.parse(cleanJsonResponse(block.text));
      return block.text;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      logger.warn("LLM JSON retry", {
        attempt: attempt + 1,
        maxAttempts: attempts,
        error: lastError.message,
      });
    }
  }

  throw new Error(
    `LLM failed to produce valid JSON after ${attempts} attempts: ${lastError?.message}`,
  );
}

async function llmVisionAnthropic(
  prompt: string,
  images: Buffer[],
): Promise<string> {
  const client = getAnthropicClient();

  const imageContent: Anthropic.Messages.ImageBlockParam[] = images.map(
    (img) => ({
      type: "image" as const,
      source: {
        type: "base64" as const,
        media_type: detectImageMediaType(img),
        data: img.toString("base64"),
      },
    }),
  );

  const response = await client.messages.create(
    {
      model,
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: [...imageContent, { type: "text", text: prompt }],
        },
      ],
    },
    { signal: AbortSignal.timeout(LLM_TIMEOUT_MS) },
  );

  const block = response.content[0];
  if (block.type !== "text") {
    throw new Error(`Unexpected response type: ${block.type}`);
  }
  return block.text;
}

// ── OpenAI implementations ──────────────────────────────────────────

async function llmOpenAI(
  prompt: string,
  options?: LlmOptions,
): Promise<string> {
  const client = await getOpenAIClient();
  let lastError: Error | null = null;
  const attempts = options?.json ? MAX_RETRIES + 1 : 1;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const currentPrompt =
      attempt === 0
        ? prompt
        : `${prompt}\n\nIMPORTANT: Your previous response was not valid JSON. Respond with ONLY a valid JSON object, no other text.`;

    const messages: any[] = [];
    if (options?.system) {
      messages.push({ role: "system", content: options.system });
    }
    messages.push({ role: "user", content: currentPrompt });

    const response = await client.chat.completions.create(
      {
        model,
        max_tokens: 4096,
        messages,
        ...(options?.json
          ? { response_format: { type: "json_object" } }
          : {}),
      },
      { signal: AbortSignal.timeout(LLM_TIMEOUT_MS) },
    );

    const text: string | null = response.choices?.[0]?.message?.content;
    if (!text) {
      throw new Error("OpenAI returned an empty response");
    }

    if (!options?.json) {
      return text;
    }

    // Validate JSON before returning
    try {
      JSON.parse(cleanJsonResponse(text));
      return text;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      logger.warn("LLM JSON retry", {
        attempt: attempt + 1,
        maxAttempts: attempts,
        error: lastError.message,
      });
    }
  }

  throw new Error(
    `LLM failed to produce valid JSON after ${attempts} attempts: ${lastError?.message}`,
  );
}

async function llmVisionOpenAI(
  prompt: string,
  images: Buffer[],
): Promise<string> {
  const client = await getOpenAIClient();

  const imageContent: any[] = images.map((img) => ({
    type: "image_url",
    image_url: {
      url: `data:${detectImageMediaType(img)};base64,${img.toString("base64")}`,
    },
  }));

  const response = await client.chat.completions.create(
    {
      model,
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: [...imageContent, { type: "text", text: prompt }],
        },
      ],
    },
    { signal: AbortSignal.timeout(LLM_TIMEOUT_MS) },
  );

  const text: string | null = response.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("OpenAI returned an empty response");
  }
  return text;
}

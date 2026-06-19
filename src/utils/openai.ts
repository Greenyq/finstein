import OpenAI from "openai";
import { getEnv } from "./env.js";

/** Default model for all text and vision agents; override with OPENAI_MODEL. */
export const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-5.4-mini";

const CALL_TIMEOUT_MS = 20_000;
const DELAY_MS: Record<number, number[]> = {
  429: [2_000],
  500: [3_000],
  502: [3_000],
  503: [3_000],
  504: [3_000],
};

interface TextContent {
  type: "text";
  text: string;
}

interface ImageContent {
  type: "image";
  source: {
    type: "base64";
    media_type: "image/jpeg" | "image/png" | "image/webp";
    data: string;
  };
}

interface MessageParams {
  model: string;
  max_tokens: number;
  system?: string;
  messages: Array<{
    role: "user" | "assistant";
    content: string | Array<TextContent | ImageContent>;
  }>;
}

export interface MessageResponse {
  content: Array<{ type: "text"; text: string }>;
}

export function getApiStatus(err: unknown): number | undefined {
  return err instanceof OpenAI.APIError ? err.status : undefined;
}

/** Flatten an OpenAI API error (or any error) into a plain loggable object. */
export function formatApiError(err: unknown): Record<string, unknown> {
  if (err instanceof OpenAI.APIError) {
    return {
      status: err.status,
      error_type: err.type,
      error_code: err.code,
      error_message: err.message,
      request_id: err.requestID,
    };
  }
  return { message: err instanceof Error ? err.message : String(err) };
}

function toResponseInput(messages: MessageParams["messages"]): OpenAI.Responses.ResponseInput {
  return messages.map((message) => ({
    role: message.role,
    content: typeof message.content === "string"
      ? message.content
      : message.content.map((part) => part.type === "text"
        ? { type: "input_text" as const, text: part.text }
        : {
            type: "input_image" as const,
            image_url: `data:${part.source.media_type};base64,${part.source.data}`,
            detail: "auto" as const,
          }),
  }));
}

/** OpenAI Responses API wrapper with bounded retries for Telegram webhooks. */
export async function createMessage(params: MessageParams): Promise<MessageResponse> {
  const client = new OpenAI({
    apiKey: getEnv().OPENAI_API_KEY,
    maxRetries: 0,
    timeout: CALL_TIMEOUT_MS,
  });

  let attempt = 0;
  while (true) {
    try {
      const response = await client.responses.create({
        model: params.model,
        instructions: params.system,
        input: toResponseInput(params.messages),
        max_output_tokens: params.max_tokens,
      });
      return { content: [{ type: "text", text: response.output_text }] };
    } catch (err) {
      const status = getApiStatus(err) ?? 0;
      const delays = DELAY_MS[status];
      if (delays && attempt < delays.length) {
        const delay = delays[attempt]!;
        console.warn(
          `OpenAI API ${status} (attempt ${attempt + 1}/${delays.length + 1}), retrying in ${delay / 1000}s...`,
          formatApiError(err),
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        attempt++;
        continue;
      }

      console.error("OpenAI API error (giving up):", formatApiError(err));
      throw err;
    }
  }
}

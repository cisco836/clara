import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { env } from "../../config/env";

let client: OpenAI | undefined;

function getClient() {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured. Clara AI workers will use fallback logic until it is set.");
  }

  client ??= new OpenAI({
    apiKey: env.OPENAI_API_KEY
  });

  return client;
}

export async function generateStructuredJson<T extends z.ZodTypeAny>(input: {
  schema: T;
  schemaName: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<z.infer<T>> {
  const textFormat = (zodTextFormat as unknown as (schema: z.ZodTypeAny, name: string) => unknown)(
    input.schema,
    input.schemaName
  );

  const response = await getClient().responses.parse({
    model: env.OPENAI_MODEL,
    input: [
      {
        role: "system",
        content: input.systemPrompt
      },
      {
        role: "user",
        content: input.userPrompt
      }
    ],
    text: {
      format: textFormat as never
    }
  });

  const parsed = response.output_parsed;
  if (!parsed) {
    throw new Error("LLM response did not include parsed structured JSON.");
  }

  return input.schema.parse(parsed);
}

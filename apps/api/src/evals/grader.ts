// The grader of an `llm-rubric`, run by promptfoo (`promptfooconfig.yaml`,
// `defaultTest.options.provider`): DeepSeek V4 Pro on the key of
// `apps/api/.env`, asked once more when its answer holds no verdict
// (`verdict.ts`). promptfoo hands the rubric's prompt as the first argument,
// a JSON list of chat messages, and reads the verdict from what is printed.
import "dotenv/config";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText, type ModelMessage } from "ai";
import { graded } from "./verdict.js";

const GRADER_MODEL = "deepseek-v4-pro";

const { GRADER_BASE_URL, GRADER_API_KEY } = process.env;
if (!GRADER_BASE_URL || !GRADER_API_KEY) throw new Error("The grader needs GRADER_BASE_URL and GRADER_API_KEY: DeepSeek's, in apps/api/.env");

const prompt = process.argv[2];
if (!prompt) throw new Error("The grader was handed no prompt");

/** One message of the rubric's prompt, as promptfoo writes it. */
type RubricMessage = { role: "system" | "user" | "assistant"; content: string };

/** The rubric's prompt as messages: promptfoo sends a JSON list of them, and a plain text is one user message. */
function messagesOf(text: string): RubricMessage[] {
  try {
    const parsed: unknown = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed as RubricMessage[];
  } catch {
    // Not JSON: a plain prompt.
  }
  return [{ role: "user", content: text }];
}

const model = createOpenAICompatible({ name: "grader", baseURL: GRADER_BASE_URL, apiKey: GRADER_API_KEY })(GRADER_MODEL);
const all = messagesOf(prompt);
// The SDK takes the system prompt apart from the messages.
const system = all.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
const messages: ModelMessage[] = all.flatMap((m) => (m.role === "system" ? [] : [{ role: m.role, content: m.content }]));

// The grader thinks before it answers: on a small cap the thinking alone spends it and the verdict comes back empty.
const answer = await graded(async () => (await generateText({ model, system, messages, maxOutputTokens: 8192 })).text);
process.stdout.write(answer);

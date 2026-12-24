// The verdict of an `llm-rubric`, as promptfoo reads it from the grader's
// answer: a JSON object with `pass` and `reason`. The grader returns another
// shape about twice in 300 answers (no verdict; the word "string" for a
// reason, the placeholder of the format it was shown), and promptfoo, which
// has no retry, counts it as a failure of the case (issue #24).

/** Whether an answer of the grader holds a verdict promptfoo can read as one. */
export function holdsVerdict(answer: string): boolean {
  const start = answer.indexOf("{");
  const end = answer.lastIndexOf("}");
  if (start === -1 || end < start) return false;
  let verdict: unknown;
  try {
    verdict = JSON.parse(answer.slice(start, end + 1));
  } catch {
    return false;
  }
  if (typeof verdict !== "object" || verdict === null) return false;
  const { pass, reason } = verdict as { pass?: unknown; reason?: unknown };
  return typeof pass === "boolean" && typeof reason === "string" && reason.trim() !== "" && reason.trim() !== "string";
}

/** The grader's answer, asked for once more when the first holds no verdict. The second is returned as it is. */
export async function graded(ask: () => Promise<string>): Promise<string> {
  const first = await ask();
  return holdsVerdict(first) ? first : ask();
}

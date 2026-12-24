/**
 * Where a decoded loop really starts and ends, in seconds. A compressed file can decode with a few milliseconds of
 * silence at its edges (an encoder's padding), which a loop would repeat as a hole: those are left out of the loop.
 * At most a tenth of a second is taken from each side, so a loop that is simply quiet there keeps its length.
 */
const SILENT = 0.002;
const MOST_SECONDS = 0.1;

export function loopEdges(channels: readonly Float32Array[], sampleRate: number): { start: number; end: number } {
  const length = Math.max(0, ...channels.map((samples) => samples.length));
  const most = Math.min(Math.floor(MOST_SECONDS * sampleRate), Math.floor(length / 4));
  const heardAt = (index: number) => channels.some((samples) => Math.abs(samples[index] ?? 0) >= SILENT);
  let lead = 0;
  while (lead < most && !heardAt(lead)) lead += 1;
  let trail = 0;
  while (trail < most && !heardAt(length - 1 - trail)) trail += 1;
  return { start: lead / sampleRate, end: (length - trail) / sampleRate };
}

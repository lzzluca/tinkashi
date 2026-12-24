// ============================================================
// MODEL — the provider key and models a user picks (Settings › Model)
// ============================================================
// GET /api/model returns a ModelSettingsAnswer; PUT takes a SaveModelSettings.

/** From the cheapest to the best a provider has; "best" are its best models whatever they cost. */
export const MODEL_TIERS = ["cheap", "balanced", "best"] as const;
export type ModelTier = (typeof MODEL_TIERS)[number];

export interface ModelOption {
  id: string;
  name: string;
  tier: ModelTier;
  /** Superseded by a newer version of its family, and still offered. */
  earlier: boolean;
}

export interface ModelProvider {
  id: string;
  name: string;
  models: ModelOption[];
}

/** What a user saved. The key itself never leaves the server: only its last 4 characters. */
export interface ModelSettings {
  provider: string;
  chatModel: string;
  /** Null: the writer uses the chat's model. */
  writerModel: string | null;
  keyLast4: string;
}

export interface ModelSettingsAnswer {
  /** What can be picked. */
  providers: ModelProvider[];
  saved: ModelSettings | null;
}

export interface SaveModelSettings {
  provider: string;
  chatModel: string;
  writerModel?: string | null;
  apiKey: string;
}

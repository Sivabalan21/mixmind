import OpenAI from "openai";

// Shared OpenAI client. Model comes from env ONLY (verify the ID in your OpenAI dashboard).
export const openai = () =>
  new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL || undefined,
  });
export const MODEL = () => {
  const m = process.env.OPENAI_MODEL;
  if (!m) throw new Error("Set OPENAI_MODEL in .env.local (or DEMO_MODE=1)");
  return m;
};

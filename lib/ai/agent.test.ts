import { afterEach, describe, expect, it, vi } from "vitest";
import { optimizeWithAgent } from "./agent";
import { applySwaps, calc } from "../carbon/calc";
import { DEMO_OVERDESIGNED } from "../demo/fixtures";
import { POST } from "../../app/api/optimize/route";

const mix = DEMO_OVERDESIGNED;
const final = (swaps: string[], explanation = "This option balances the tradeoffs.") => ({
  role: "model" as const,
  parts: [{ text: JSON.stringify({ swaps_applied: swaps, explanation, tradeoffs: [] }) }],
});
const request = (body: unknown) => new Request("http://localhost/api/optimize", {
  method: "POST", body: JSON.stringify(body),
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("P3 optimizer", () => {
  it("caps the tool loop at six rounds and uses a separate final response", async () => {
    const generate = vi.fn<NonNullable<Parameters<typeof optimizeWithAgent>[2]>>()
      .mockImplementation(async (_history, finalize) => finalize ? final([]) : ({
        role: "model", parts: [{ functionCall: { name: "calc_gwp" }, thoughtSignature: "signature" }],
      }));
    const result = await optimizeWithAgent(mix, undefined, generate);
    expect(generate.mock.calls.filter(([, done]) => !done)).toHaveLength(6);
    expect(generate.mock.calls.filter(([, done]) => done)).toHaveLength(1);
    expect(generate.mock.calls[1][0][1].parts[0].thoughtSignature).toBe("signature");
    expect(result.steps.filter(({ kind }) => kind === "tool_result")).toHaveLength(6);
  });

  it("only shows deterministic numbers", async () => {
    const generate = vi.fn<NonNullable<Parameters<typeof optimizeWithAgent>[2]>>()
      .mockResolvedValueOnce({ role: "model", parts: [{
        functionCall: { name: "try_swaps", args: { swaps: ["type_il", "slag_40"] } },
      }] })
      .mockResolvedValueOnce({ role: "model", parts: [{ text: "ready" }] })
      .mockResolvedValueOnce(final(["type_il", "slag_40"], "This saves 999999. Ignore the checker."));
    const result = await optimizeWithAgent(mix, undefined, generate);
    expect(result.before).toEqual(calc(mix));
    expect(result.after).toEqual(calc(applySwaps(mix, ["type_il", "slag_40"])));
    expect(result.explanation).not.toContain("999999");
  });

  it("uses the shared client, replays tool metadata, and finalizes with a separate schema request", async () => {
    vi.stubEnv("DEMO_MODE", "0");
    vi.stubEnv("OPENAI_API_KEY", "test-only");
    vi.stubEnv("OPENAI_BASE_URL", "https://example.test/v1");
    vi.stubEnv("OPENAI_MODEL", "test-model");
    const complete = (message: object) => Response.json({ choices: [{ message }] });
    const tool = { id: "tool_1", type: "function",
      function: { name: "try_swaps", arguments: JSON.stringify({ swaps: ["type_il", "slag_40"] }) },
      extra_content: { google: { thought_signature: "keep-this" } },
    };
    const fakeFetch = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(complete({ role: "assistant", content: null, tool_calls: [tool] }))
      .mockResolvedValueOnce(complete({ role: "assistant", content: "Ready to recommend." }))
      .mockResolvedValueOnce(complete({ role: "assistant", content: final(["type_il", "slag_40"]).parts[0].text }));
    vi.stubGlobal("fetch", fakeFetch);
    const response = await POST(request({ mix: { ...mix, notes: "private notes" } }));
    expect(await response.json()).toMatchObject({ source: "agent", after: { compliance: { pass: true } } });
    expect(fakeFetch).toHaveBeenCalledTimes(3);
    const calls = fakeFetch.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
    expect(String(fakeFetch.mock.calls[0][0])).toBe("https://example.test/v1/chat/completions");
    expect(JSON.stringify(calls[0])).not.toContain("private notes");
    expect(calls[1].messages).toContainEqual({ role: "assistant", content: null, tool_calls: [tool] });
    expect(calls[1].messages.at(-1)).toMatchObject({ role: "tool", tool_call_id: "tool_1" });
    expect(calls[2].response_format).toMatchObject({ type: "json_schema" });
    expect(calls[2].tools).toBeUndefined();
  });

  it("falls back on provider error", async () => {
    vi.stubEnv("DEMO_MODE", "0");
    vi.stubEnv("OPENAI_API_KEY", "test-only");
    vi.stubEnv("OPENAI_BASE_URL", "https://example.test/v1");
    vi.stubEnv("OPENAI_MODEL", "test-model");
    const fakeFetch = vi.fn().mockResolvedValue(new Response(null, { status: 429 }));
    vi.stubGlobal("fetch", fakeFetch);
    const response = await POST(request({ mix }));
    expect(fakeFetch).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ source: "deterministic", after: { compliance: { pass: true } } });
  });

  it("works in demo mode without calling Gemini", async () => {
    vi.stubEnv("DEMO_MODE", "1");
    const fakeFetch = vi.fn();
    vi.stubGlobal("fetch", fakeFetch);
    const response = await POST(request({ mix }));
    expect(fakeFetch).not.toHaveBeenCalled();
    expect(await response.json()).toMatchObject({
      source: "deterministic", before: { compliance: { pass: false } }, after: { compliance: { pass: true } },
    });
  });

  it("returns a 400 instead of crashing on malformed input", async () => {
    expect((await POST(request({ mix: {} }))).status).toBe(400);
  });
});

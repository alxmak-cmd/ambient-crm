// Netlify function: POST /.netlify/functions/extract
// Proxies the Anthropic API so the key never reaches the client.
// Env var required: ANTHROPIC_API_KEY

const { SYSTEM_PROMPT, buildUserMessage } = require("../../shared/extraction_prompt.js");

const MODEL = "claude-sonnet-4-6";
const MAX_INPUT_CHARS = 12000;

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return resp(405, { error: "POST only" });
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return resp(400, { error: "Request body must be JSON" });
  }

  const inputText = (body.input_text || "").toString();
  const sourceType = (body.source_type || "unknown").toString();

  if (!inputText.trim()) return resp(400, { error: "input_text is required" });
  if (inputText.length > MAX_INPUT_CHARS) {
    return resp(400, { error: `input_text exceeds ${MAX_INPUT_CHARS} characters` });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return resp(500, { error: "Server is not configured (missing API key)" });

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4000,
        temperature: 0,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: buildUserMessage(inputText, sourceType) }],
      }),
    });

    const data = await r.json();
    if (!r.ok) {
      return resp(502, { error: data?.error?.message || "Upstream API error" });
    }

    const text = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    const clean = text.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch {
      return resp(502, { error: "Model returned non-JSON output", raw: clean.slice(0, 2000) });
    }

    if (!Array.isArray(parsed.mutations)) {
      return resp(502, { error: "Model output missing mutations array", raw: clean.slice(0, 2000) });
    }

    return resp(200, parsed);
  } catch (err) {
    return resp(502, { error: "Extraction failed: " + (err.message || "unknown error") });
  }
};

function resp(statusCode, obj) {
  return {
    statusCode,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(obj),
  };
}

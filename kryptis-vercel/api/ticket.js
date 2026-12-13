// Vercel Serverless Function: POST /api/ticket
// Env vars (Vercel dashboard > Settings > Environment Variables):
//   ANTHROPIC_API_KEY (required), ACCESS_CODE (recommended)
export const config = { api: { bodyParser: { sizeLimit: "8mb" } } };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: "ANTHROPIC_API_KEY not set" });
  if (process.env.ACCESS_CODE && req.headers["x-access-code"] !== process.env.ACCESS_CODE)
    return res.status(401).json({ error: "unauthorized" });

  const { prompt, image, type } = req.body || {};
  if (!prompt || !image || String(image).length > 7000000) return res.status(400).json({ error: "bad input" });
  if (!/^image\/(jpeg|png|webp|gif)$/.test(type || "")) return res.status(400).json({ error: "bad type" });

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 2000,
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: type, data: image } },
          { type: "text", text: String(prompt).slice(0, 4000) + "\nReturn only the JSON object, no other text." },
        ],
      }],
    }),
  });
  if (r.status === 429) return res.status(429).json({ error: "rate_limited" });
  if (!r.ok) return res.status(502).json({ error: "upstream " + r.status });
  const data = await r.json();
  const text = (data.content || []).map((c) => c.text || "").join("");
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return res.status(502).json({ error: "no json in reply" });
  try { return res.status(200).json(JSON.parse(m[0])); } catch { return res.status(502).json({ error: "invalid json" }); }
}

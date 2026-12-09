// ElevenLabs text-to-speech proxy — keeps the API key server-side.
// GET /api/tts?text=...&voice=...  →  audio/mpeg
// Requires ELEVENLABS_API_KEY in Vercel → Settings → Environment Variables.

const DEFAULT_VOICE = '21m00Tcm4TlvDq8ikWAM' // Rachel — warm, friendly
const MODEL = 'eleven_turbo_v2_5' // fast + cheap (0.5 credit/char via API)

export default async function handler(req, res) {
  const text = String(req.query.text || '').trim()
  const voice = String(req.query.voice || DEFAULT_VOICE)

  if (!text) return res.status(400).json({ error: 'missing text' })
  if (text.length > 500) return res.status(400).json({ error: 'text too long (max 500 chars)' })

  const key = process.env.ELEVENLABS_API_KEY
  if (!key) return res.status(500).json({ error: 'ELEVENLABS_API_KEY not set on the server' })

  const upstream = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}`, {
    method: 'POST',
    headers: {
      'xi-api-key': key,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: MODEL,
      voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.25 },
    }),
  })

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => '')
    return res.status(upstream.status).json({ error: `elevenlabs ${upstream.status}: ${detail.slice(0, 300)}` })
  }

  const audio = Buffer.from(await upstream.arrayBuffer())
  res.setHeader('Content-Type', 'audio/mpeg')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  return res.status(200).send(audio)
}

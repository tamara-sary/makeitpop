// tts.ts — Josh voice (ElevenLabs) with browser speechSynthesis fallback.
// Real Josh served by GET /api/tts?text=... (needs ELEVENLABS_API_KEY on Vercel).
// Never change the voice — the founder wants Josh kept.

const CACHE = new Map<string, ArrayBuffer>()
let _ctx: AudioContext | null = null

function ctx(): AudioContext {
  if (!_ctx) _ctx = new AudioContext()
  if (_ctx.state === 'suspended') void _ctx.resume()
  return _ctx
}

async function playBuf(buf: ArrayBuffer): Promise<void> {
  const c = ctx()
  const decoded = await c.decodeAudioData(buf.slice(0))
  const src = c.createBufferSource()
  src.buffer = decoded
  src.connect(c.destination)
  return new Promise<void>(res => { src.onended = () => res(); src.start() })
}

function speakBrowser(text: string): void {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const voices = window.speechSynthesis.getVoices()
  const pick =
    voices.find(v => /josh/i.test(v.name)) ??
    voices.find(v => /daniel|thomas|alex/i.test(v.name) && v.lang.startsWith('en')) ??
    voices.find(v => v.lang.startsWith('en-'))
  if (pick) u.voice = pick
  u.rate = 0.88
  u.pitch = 1.0
  window.speechSynthesis.speak(u)
}

/** Speak text via Josh (ElevenLabs) with browser TTS fallback. Fire-and-forget. */
export function speak(text: string): void {
  void (async () => {
    try {
      if (CACHE.has(text)) { await playBuf(CACHE.get(text)!); return }
      const url = '/api/tts?' + new URLSearchParams({ text })
      const res = await fetch(url)
      if (!res.ok) throw new Error(`TTS ${res.status}`)
      const buf = await res.arrayBuffer()
      CACHE.set(text, buf)
      await playBuf(buf)
    } catch {
      speakBrowser(text)
    }
  })()
}

export function cancelSpeech(): void {
  window.speechSynthesis?.cancel()
}

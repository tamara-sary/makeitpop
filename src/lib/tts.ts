// tts.ts — Josh (ElevenLabs) via /api/tts, browser speechSynthesis fallback.
// Never change the voice — the founder wants Josh kept.

const CACHE = new Map<string, ArrayBuffer>()
let _ctx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!_ctx) _ctx = new AudioContext()
  if (_ctx.state === 'suspended') void _ctx.resume()
  return _ctx
}

async function playBuf(buf: ArrayBuffer): Promise<void> {
  const c = getCtx()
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
  u.lang = 'en-US'
  u.rate = 0.85
  u.pitch = 1.1
  const voices = window.speechSynthesis.getVoices()
  const v = voices.find(x => /Josh|male|Daniel|David|George|UK English Male/i.test(x.name))
    || voices.find(x => x.lang === 'en-GB')
    || voices[0]
  if (v) u.voice = v
  window.speechSynthesis.speak(u)
}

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
